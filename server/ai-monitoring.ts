import { db } from './db';
import { aiErrorLogs, aiMonitoringState } from '../shared/schema';
import { eq, sql } from 'drizzle-orm';
import { analyzeError } from './ai-service';
import { readFileSync, readdirSync, statSync } from 'fs';
import { join } from 'path';

interface LogEntry {
  timestamp: string;
  level: string;
  message: string;
  context?: any;
}

// Check if required AI monitoring tables exist
async function checkAITablesExist(): Promise<boolean> {
  try {
    const result = await db.execute(sql`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'ai_monitoring_state'
      ) as ai_monitoring_exists,
      EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'ai_error_logs'
      ) as ai_error_logs_exists
    `);
    
    const row = result.rows[0] as { ai_monitoring_exists: boolean; ai_error_logs_exists: boolean };
    return row.ai_monitoring_exists && row.ai_error_logs_exists;
  } catch (error) {
    console.error('[AI Monitor] Error checking table existence:', error);
    return false;
  }
}

async function parseLogs(): Promise<LogEntry[]> {
  const logs: LogEntry[] = [];
  
  try {
    // Check if /tmp/logs directory exists
    const logsDir = '/tmp/logs';
    
    try {
      const files = readdirSync(logsDir);
      
      for (const file of files) {
        if (file.endsWith('.log')) {
          const filePath = join(logsDir, file);
          const stats = statSync(filePath);
          
          // Only read recent logs (last 5 minutes)
          const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;
          if (stats.mtimeMs < fiveMinutesAgo) {
            continue;
          }
          
          try {
            const content = readFileSync(filePath, 'utf-8');
            const lines = content.split('\n').filter(l => l.trim());
            
            for (const line of lines) {
              // Try to parse as JSON log
              try {
                const entry = JSON.parse(line);
                if (entry.level && (entry.level === 'error' || entry.level === 'ERROR')) {
                  logs.push({
                    timestamp: entry.timestamp || new Date().toISOString(),
                    level: 'error',
                    message: entry.message || entry.msg || line,
                    context: entry,
                  });
                }
              } catch {
                // Not JSON, check for error keywords
                if (line.toLowerCase().includes('error') || line.toLowerCase().includes('exception')) {
                  logs.push({
                    timestamp: new Date().toISOString(),
                    level: 'error',
                    message: line,
                  });
                }
              }
            }
          } catch (err) {
            console.error(`Error reading log file ${file}:`, err);
          }
        }
      }
    } catch (err) {
      // Logs directory doesn't exist or can't be read
      console.log('No logs directory found at /tmp/logs');
    }
  } catch (error) {
    console.error('Error parsing logs:', error);
  }
  
  return logs;
}

export async function monitorErrors(): Promise<void> {
  try {
    console.log('[AI Monitor] Starting error monitoring...');
    
    // Parse logs for errors
    const logEntries = await parseLogs();
    
    if (logEntries.length === 0) {
      console.log('[AI Monitor] No errors found');
      
      // Update monitoring state
      await db.insert(aiMonitoringState).values({
        id: 'singleton',
        lastErrorCheckAt: new Date(),
        errorCheckStatus: 'success',
      }).onConflictDoUpdate({
        target: aiMonitoringState.id,
        set: {
          lastErrorCheckAt: new Date(),
          errorCheckStatus: 'success',
          updatedAt: new Date(),
        },
      });
      
      return;
    }
    
    console.log(`[AI Monitor] Found ${logEntries.length} errors to analyze`);
    
    // Analyze each error with AI
    for (const entry of logEntries) {
      try {
        // Check if this error already exists (based on message)
        const existing = await db.query.aiErrorLogs.findFirst({
          where: eq(aiErrorLogs.message, entry.message),
        });
        
        if (existing) {
          // Update occurrence count
          await db.update(aiErrorLogs)
            .set({
              occurrenceCount: (existing.occurrenceCount || 0) + 1,
              lastOccurrence: new Date(),
            })
            .where(eq(aiErrorLogs.id, existing.id));
          
          console.log(`[AI Monitor] Updated occurrence count for error: ${existing.id}`);
        } else {
          // Analyze with AI
          const analysis = await analyzeError(
            'runtime',
            entry.message,
            entry.context?.stack,
            entry.context
          );
          
          // Store in database
          await db.insert(aiErrorLogs).values({
            errorType: 'runtime',
            severity: analysis.severity,
            message: entry.message,
            stackTrace: entry.context?.stack || null,
            context: entry.context ? JSON.stringify(entry.context) : null,
            aiAnalysis: analysis.analysis,
            aiSuggestion: analysis.suggestion,
          });
          
          console.log(`[AI Monitor] Logged new error with ${analysis.severity} severity`);
        }
      } catch (error) {
        console.error('[AI Monitor] Error processing log entry:', error);
      }
    }
    
    // Update monitoring state
    await db.insert(aiMonitoringState).values({
      id: 'singleton',
      lastErrorCheckAt: new Date(),
      errorCheckStatus: 'success',
    }).onConflictDoUpdate({
      target: aiMonitoringState.id,
      set: {
        lastErrorCheckAt: new Date(),
        errorCheckStatus: 'success',
        updatedAt: new Date(),
      },
    });
    
    console.log('[AI Monitor] Error monitoring complete');
  } catch (error) {
    console.error('[AI Monitor] Error monitoring failed:', error);
    
    // Update monitoring state with error
    await db.insert(aiMonitoringState).values({
      id: 'singleton',
      lastErrorCheckAt: new Date(),
      errorCheckStatus: 'error',
    }).onConflictDoUpdate({
      target: aiMonitoringState.id,
      set: {
        lastErrorCheckAt: new Date(),
        errorCheckStatus: 'error',
        updatedAt: new Date(),
      },
    });
  }
}

// Start monitoring interval (every minute)
let monitoringInterval: NodeJS.Timeout | null = null;

export async function startErrorMonitoring(): Promise<void> {
  if (monitoringInterval) {
    return; // Already running
  }
  
  // Check if AI monitoring is enabled via environment variable
  const isEnabled = process.env.AI_MONITORING_ENABLED === 'true';
  if (!isEnabled) {
    console.log('[AI Monitor] AI error monitoring is disabled (AI_MONITORING_ENABLED not set to "true")');
    return;
  }
  
  // Check if required tables exist
  const tablesExist = await checkAITablesExist();
  if (!tablesExist) {
    console.warn('[AI Monitor] AI error monitoring disabled: required tables (ai_monitoring_state, ai_error_logs) do not exist in database.');
    console.warn('[AI Monitor] To enable: 1) Run "npm run db:push" in production, 2) Set AI_MONITORING_ENABLED=true');
    return;
  }
  
  console.log('[AI Monitor] Starting error monitoring service (runs every 1 minute)');
  
  // Run immediately
  monitorErrors().catch(console.error);
  
  // Then run every minute
  monitoringInterval = setInterval(() => {
    monitorErrors().catch(console.error);
  }, 60 * 1000); // 1 minute
}

export function stopErrorMonitoring(): void {
  if (monitoringInterval) {
    clearInterval(monitoringInterval);
    monitoringInterval = null;
    console.log('[AI Monitor] Error monitoring service stopped');
  }
}
