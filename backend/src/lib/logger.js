const isProduction = process.env.NODE_ENV === 'production';

function formatLog(level, message, meta) {
  if (isProduction) {
    return JSON.stringify({
      timestamp: new Date().toISOString(),
      level,
      message,
      ...meta
    });
  }
  
  const colorMap = {
    info: '\x1b[32m',  // Green
    warn: '\x1b[33m',  // Yellow
    error: '\x1b[31m', // Red
    debug: '\x1b[34m'  // Blue
  };
  const resetColor = '\x1b[0m';
  const color = colorMap[level] || resetColor;
  
  const metaString = meta && Object.keys(meta).length > 0 
    ? ` ${JSON.stringify(meta)}` 
    : '';
    
  return `[${new Date().toLocaleTimeString()}] ${color}${level.toUpperCase()}${resetColor}: ${message}${metaString}`;
}

const logger = {
  info: (message, meta) => console.log(formatLog('info', message, meta)),
  warn: (message, meta) => console.warn(formatLog('warn', message, meta)),
  error: (message, meta) => console.error(formatLog('error', message, meta)),
  debug: (message, meta) => console.log(formatLog('debug', message, meta))
};

module.exports = logger;
