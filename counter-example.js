/**
 * Counter Example Application
 * 
 * This example demonstrates the basic usage of the Virtual DOM library
 * by creating a simple counter application with increment and decrement buttons.
 * 
 * Key concepts demonstrated:
 * - Virtual DOM creation using h() and text()
 * - State management with init()
 * - Event handling with onClick handlers
 * - Message-based state updates
 */

// Import the Virtual DOM library functions
let h, text, init;

if (typeof window !== 'undefined' && window.VirtualDOM) {
  // Browser environment
  ({ h, text, init } = window.VirtualDOM);
} else if (typeof require !== 'undefined') {
  // Node.js environment
  ({ h, text, init } = require('./virtual-dom.js'));
} else {
  throw new Error('Virtual DOM library not available');
}

/**
 * Initial application state
 * The counter starts at 0
 */
const initialState = {
  count: 0
};

/**
 * Message types for state updates
 * Using constants helps prevent typos and makes the code more maintainable
 */
const Messages = {
  INCREMENT: 'INCREMENT',
  DECREMENT: 'DECREMENT',
  RESET: 'RESET'
};

/**
 * Update function - handles state transitions based on messages
 * 
 * @param {object} state - Current application state
 * @param {object} message - Message object describing the action to take
 * @param {function} enqueue - Function to enqueue additional messages (not used in this example)
 * @returns {object} New state object
 */
function update(state, message, enqueue) {
  // Handle different message types
  switch (message.type) {
    case Messages.INCREMENT:
      // Return new state with incremented count
      return {
        ...state,
        count: state.count + 1
      };
      
    case Messages.DECREMENT:
      // Return new state with decremented count
      return {
        ...state,
        count: state.count - 1
      };
      
    case Messages.RESET:
      // Reset counter to 0
      return {
        ...state,
        count: 0
      };
      
    default:
      // Unknown message type - return current state unchanged
      console.warn('Unknown message type:', message.type);
      return state;
  }
}

/**
 * View function - renders the current state as a virtual DOM tree
 * 
 * @param {object} state - Current application state
 * @param {function} enqueue - Function to enqueue messages from event handlers
 * @returns {object} Virtual DOM tree representing the UI
 */
function view(state, enqueue) {
  return h('div', { className: 'counter-app' }, [
    // Application title
    h('h1', {}, [
      text('Virtual DOM Counter Example')
    ]),
    
    // Counter display section
    h('div', { className: 'counter-display' }, [
      h('h2', {}, [
        text('Count: '),
        h('span', { className: 'count-value' }, [
          text(state.count.toString())
        ])
      ])
    ]),
    
    // Button controls section
    h('div', { className: 'counter-controls' }, [
      // Decrement button
      h('button', {
        className: 'btn btn-decrement',
        onClick: (event, enqueue) => {
          // Prevent default button behavior
          event.preventDefault();
          
          // Enqueue decrement message
          enqueue({ type: Messages.DECREMENT });
        }
      }, [
        text('- Decrement')
      ]),
      
      // Reset button (only show when count is not 0)
      ...(state.count !== 0 ? [
        h('button', {
          className: 'btn btn-reset',
          onClick: (event, enqueue) => {
            event.preventDefault();
            enqueue({ type: Messages.RESET });
          }
        }, [
          text('Reset')
        ])
      ] : []),
      
      // Increment button
      h('button', {
        className: 'btn btn-increment',
        onClick: (event, enqueue) => {
          event.preventDefault();
          
          // Enqueue increment message
          enqueue({ type: Messages.INCREMENT });
        }
      }, [
        text('+ Increment')
      ])
    ]),
    
    // Information section
    h('div', { className: 'counter-info' }, [
      h('p', {}, [
        text('Click the buttons to increment or decrement the counter. ')
      ]),
      h('p', {}, [
        text('This demonstrates basic state management and event handling with the Virtual DOM library.')
      ])
    ])
  ]);
}

/**
 * Initialize and start the counter application
 * This function sets up the application and returns the enqueue function
 * for external message dispatching if needed
 */
function startCounterApp() {
  // Find the root element where the app will be mounted
  const rootElement = document.getElementById('counter-root');
  
  if (!rootElement) {
    throw new Error('Root element with id "counter-root" not found');
  }
  
  // Initialize the Virtual DOM application
  // This sets up the state management, event handling, and rendering loop
  const enqueue = init(initialState, update, view, rootElement);
  
  // Log successful initialization
  console.log('Counter application initialized successfully');
  
  // Return enqueue function for external use (e.g., testing or debugging)
  return enqueue;
}

// Export for use in other modules or make available globally
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    initialState,
    Messages,
    update,
    view,
    startCounterApp
  };
} else if (typeof window !== 'undefined') {
  // Make functions available globally for browser use
  window.CounterApp = {
    initialState,
    Messages,
    update,
    view,
    startCounterApp
  };
  
  // Auto-start the application when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startCounterApp);
  } else {
    // DOM is already ready
    startCounterApp();
  }
}