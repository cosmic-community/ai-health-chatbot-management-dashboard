(function() {
  // Only run in iframe context (dashboard preview)
  if (window.self === window.top) return;
  
  const logs = [];
  const MAX_LOGS = 500;
  
  // Store original console methods
  const originalConsole = {
    log: console.log,
    warn: console.warn,
    error: console.error,
    info: console.info,
    debug: console.debug
  };
  
  // Enhanced error serialization
  function serializeError(error) {
    if (error instanceof Error) {
      return {
        name: error.name,
        message: error.message,
        stack: error.stack,
        type: 'Error'
      };
    }
    return error;
  }
  
  // Enhanced object serialization
  function serializeValue(value) {
    try {
      if (typeof value === 'function') {
        return '[Function: ' + value.name + ']';
      }
      if (value instanceof Error) {
        return serializeError(value);
      }
      if (typeof value === 'object' && value !== null) {
        // Handle circular references and complex objects
        return JSON.stringify(value, function(key, val) {
          if (typeof val === 'function') {
            return '[Function: ' + val.name + ']';
          }
          if (val instanceof Error) {
            return serializeError(val);
          }
          return val;
        }, 2);
      }
      return String(value);
    } catch (e) {
      return '[Unserializable Object]';
    }
  }
  
  // Capture console logs
  function captureLog(level, args) {
    const timestamp = new Date().toISOString();
    const message = Array.from(args).map(arg => serializeValue(arg)).join(' ');
    
    const logEntry = {
      timestamp,
      level,
      message,
      url: window.location.href
    };
    
    logs.push(logEntry);
    if (logs.length > MAX_LOGS) {
      logs.shift();
    }
    
    // Send to parent dashboard
    try {
      window.parent.postMessage({
        type: 'console-log',
        log: logEntry
      }, '*');
    } catch (e) {
      // Silently fail if postMessage fails
    }
    
    // Call original console method
    originalConsole[level].apply(console, args);
  }
  
  // Override console methods
  console.log = function(...args) { captureLog('log', args); };
  console.warn = function(...args) { captureLog('warn', args); };
  console.error = function(...args) { captureLog('error', args); };
  console.info = function(...args) { captureLog('info', args); };
  console.debug = function(...args) { captureLog('debug', args); };
  
  // Capture unhandled errors
  window.addEventListener('error', function(event) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level: 'error',
      message: 'Unhandled Error: ' + event.message + ' at ' + event.filename + ':' + event.lineno + ':' + event.colno,
      url: window.location.href,
      error: serializeError(event.error)
    };
    
    logs.push(logEntry);
    if (logs.length > MAX_LOGS) {
      logs.shift();
    }
    
    try {
      window.parent.postMessage({
        type: 'console-log',
        log: logEntry
      }, '*');
    } catch (e) {}
  });
  
  // Capture unhandled promise rejections
  window.addEventListener('unhandledrejection', function(event) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level: 'error',
      message: 'Unhandled Promise Rejection: ' + serializeValue(event.reason),
      url: window.location.href,
      rejection: serializeValue(event.reason)
    };
    
    logs.push(logEntry);
    if (logs.length > MAX_LOGS) {
      logs.shift();
    }
    
    try {
      window.parent.postMessage({
        type: 'console-log',
        log: logEntry
      }, '*');
    } catch (e) {}
  });
  
  // Send ready message to parent
  function sendReady() {
    try {
      window.parent.postMessage({
        type: 'console-capture-ready',
        url: window.location.href,
        timestamp: new Date().toISOString(),
        route: {
          pathname: window.location.pathname,
          search: window.location.search,
          hash: window.location.hash,
          href: window.location.href
        }
      }, '*');
    } catch (e) {}
  }
  
  // Send route change message
  function sendRouteChange() {
    try {
      window.parent.postMessage({
        type: 'route-change',
        route: {
          pathname: window.location.pathname,
          search: window.location.search,
          hash: window.location.hash,
          href: window.location.href
        },
        timestamp: new Date().toISOString()
      }, '*');
    } catch (e) {}
  }
  
  // Monitor route changes for SPAs
  const originalPushState = history.pushState;
  const originalReplaceState = history.replaceState;
  
  history.pushState = function(...args) {
    originalPushState.apply(history, args);
    setTimeout(sendRouteChange, 0);
  };
  
  history.replaceState = function(...args) {
    originalReplaceState.apply(history, args);
    setTimeout(sendRouteChange, 0);
  };
  
  window.addEventListener('popstate', sendRouteChange);
  window.addEventListener('hashchange', sendRouteChange);
  
  // Initialize
  if (document.readyState === 'complete') {
    sendReady();
  } else {
    window.addEventListener('load', sendReady);
  }
})();