/**
 * Virtual DOM Library
 * A lightweight virtual DOM implementation for building interactive web applications
 */

/**
 * Creates a virtual element node
 * @param {string} tag - The HTML tag name
 * @param {object} properties - Properties and attributes for the element
 * @param {array} children - Array of child virtual nodes
 * @returns {object} Virtual element node
 */
function h(tag, properties = {}, children = []) {
  // Validate tag parameter
  if (typeof tag !== 'string' || tag.trim() === '') {
    throw new Error('Tag must be a non-empty string');
  }

  // Validate properties parameter
  if (properties !== null && typeof properties !== 'object') {
    throw new Error('Properties must be an object or null');
  }

  // Ensure properties is an object
  if (properties === null) {
    properties = {};
  }

  // Validate children parameter
  if (!Array.isArray(children)) {
    throw new Error('Children must be an array');
  }

  // Validate each child node
  children.forEach((child, index) => {
    if (!isValidVirtualNode(child)) {
      throw new Error(
        `Invalid child node at index ${index}. Child must be a virtual node created with h() or text()`
      );
    }
  });

  return {
    tag: tag.trim(),
    properties,
    children,
  };
}

/**
 * Creates a virtual text node
 * @param {string} content - The text content
 * @returns {object} Virtual text node
 */
function text(content) {
  // Validate content parameter
  if (typeof content !== 'string' && typeof content !== 'number') {
    throw new Error('Text content must be a string or number');
  }

  return {
    text: String(content),
  };
}

/**
 * Validates if an object is a valid virtual node
 * @param {*} node - The node to validate
 * @returns {boolean} True if valid virtual node, false otherwise
 */
function isValidVirtualNode(node) {
  if (!node || typeof node !== 'object') {
    return false;
  }

  // Check if it's a text node
  if (node.hasOwnProperty('text')) {
    return (
      typeof node.text === 'string' &&
      !node.hasOwnProperty('tag') &&
      !node.hasOwnProperty('properties') &&
      !node.hasOwnProperty('children')
    );
  }

  // Check if it's an element node
  if (node.hasOwnProperty('tag')) {
    return (
      typeof node.tag === 'string' &&
      node.tag.trim() !== '' &&
      typeof node.properties === 'object' &&
      node.properties !== null &&
      Array.isArray(node.children) &&
      !node.hasOwnProperty('text')
    );
  }

  return false;
}

/**
 * Compares two virtual nodes and returns a diff object describing changes needed
 * @param {object} oldNode - The previous virtual node
 * @param {object} newNode - The new virtual node
 * @returns {object} Diff object with type and change details
 */
function diff(oldNode, newNode) {
  // Handle case where new node doesn't exist (removal)
  if (!newNode) {
    return { type: 'remove' };
  }

  // Handle case where old node doesn't exist (creation)
  if (!oldNode) {
    return { type: 'create', node: newNode };
  }

  // Handle text nodes
  if (oldNode.text !== undefined && newNode.text !== undefined) {
    if (oldNode.text === newNode.text) {
      return { type: 'noop' };
    } else {
      return { type: 'replace', node: newNode };
    }
  }

  // Handle case where node types are different (text vs element or different tags)
  if (oldNode.text !== undefined || newNode.text !== undefined || oldNode.tag !== newNode.tag) {
    return { type: 'replace', node: newNode };
  }

  // Both are element nodes with same tag - check for modifications
  const propertiesDiff = diffProperties(oldNode.properties, newNode.properties);
  const childrenDiff = diffList(oldNode.children, newNode.children);

  // Check if there are any changes
  const hasPropertyChanges =
    (propertiesDiff.add && Object.keys(propertiesDiff.add).length > 0) ||
    (propertiesDiff.remove && propertiesDiff.remove.length > 0);
  const hasChildChanges = childrenDiff.some(childDiff => childDiff.type !== 'noop');

  if (!hasPropertyChanges && !hasChildChanges) {
    return { type: 'noop' };
  }

  return {
    type: 'modify',
    properties: propertiesDiff,
    children: childrenDiff,
  };
}

/**
 * Compares two arrays of child nodes and returns an array of diff operations
 * @param {array} oldChildren - Array of previous child virtual nodes
 * @param {array} newChildren - Array of new child virtual nodes
 * @returns {array} Array of diff objects for each child position
 */
function diffList(oldChildren = [], newChildren = []) {
  const diffs = [];
  const maxLength = Math.max(oldChildren.length, newChildren.length);

  for (let i = 0; i < maxLength; i++) {
    const oldChild = oldChildren[i];
    const newChild = newChildren[i];

    diffs.push(diff(oldChild, newChild));
  }

  return diffs;
}

/**
 * Compares two property objects and returns differences
 * @param {object} oldProperties - Previous properties object
 * @param {object} newProperties - New properties object
 * @returns {object} Object with 'add' and 'remove' properties describing changes
 */
function diffProperties(oldProperties = {}, newProperties = {}) {
  const add = {};
  const remove = [];

  // Find properties to add or modify
  for (const prop in newProperties) {
    if (oldProperties[prop] !== newProperties[prop]) {
      add[prop] = newProperties[prop];
    }
  }

  // Find properties to remove
  for (const prop in oldProperties) {
    if (!(prop in newProperties)) {
      remove.push(prop);
    }
  }

  return { add, remove };
}

/**
 * Determines if a property should be set as an attribute or DOM property
 * @param {string} prop - The property name
 * @returns {boolean} True if should be set as attribute, false for DOM property
 */
function isAttribute(prop) {
  // Properties that should always be set as attributes
  const attributes = new Set([
    'id', 'class', 'className', 'style', 'title', 'lang', 'dir',
    'tabindex', 'role', 'aria-label', 'aria-hidden', 'aria-expanded',
    'data-', 'href', 'src', 'alt', 'type', 'name', 'placeholder',
    'disabled', 'readonly', 'required', 'multiple', 'selected',
    'checked', 'hidden', 'open', 'defer', 'async', 'autoplay',
    'controls', 'loop', 'muted', 'preload', 'crossorigin'
  ]);

  // Check for data- and aria- attributes
  if (prop.startsWith('data-') || prop.startsWith('aria-')) {
    return true;
  }

  // Check if it's in our attributes set
  return attributes.has(prop);
}

/**
 * Sets a property on a DOM element, choosing between attribute and property setting
 * @param {string} prop - The property name
 * @param {*} value - The property value
 * @param {Element} element - The DOM element to set the property on
 */
function setProperty(prop, value, element) {
  // Handle special case for className
  if (prop === 'className') {
    element.className = value || '';
    return;
  }

  // Handle boolean attributes
  if (typeof value === 'boolean') {
    if (value) {
      element.setAttribute(prop, '');
    } else {
      element.removeAttribute(prop);
    }
    return;
  }

  // Handle null/undefined values by removing the property/attribute
  if (value == null) {
    element.removeAttribute(prop);
    if (prop in element) {
      try {
        element[prop] = '';
      } catch (e) {
        // Some properties are read-only, ignore errors
      }
    }
    return;
  }

  // Decide whether to use attribute or property
  if (isAttribute(prop)) {
    element.setAttribute(prop, String(value));
  } else {
    try {
      element[prop] = value;
    } catch (e) {
      // Fallback to attribute if property setting fails
      element.setAttribute(prop, String(value));
    }
  }
}

/**
 * Extracts event name from a property key (e.g., 'onClick' -> 'click')
 * @param {string} property - The property name to check
 * @returns {string|null} The event name if it's an event handler, null otherwise
 */
function getEventName(property) {
  // Check if property starts with 'on' and has at least one more character
  if (property.length > 2 && property.startsWith('on')) {
    // Extract event name and convert to lowercase
    return property.slice(2).toLowerCase();
  }
  return null;
}

/**
 * Sets up event listeners on a DOM element using event delegation
 * @param {Element} element - The DOM element to set up listeners on
 * @param {object} properties - Properties object containing event handlers
 * @param {function} enqueue - Function to enqueue messages from event handlers
 */
function setEventListeners(element, properties, enqueue) {
  // Store event handlers on the element for later reference
  if (!element._eventHandlers) {
    element._eventHandlers = {};
  }

  // Process each property to find event handlers
  for (const prop in properties) {
    const eventName = getEventName(prop);
    if (eventName && typeof properties[prop] === 'function') {
      const handler = properties[prop];
      
      // Store the handler reference
      element._eventHandlers[eventName] = handler;
      
      // Set up event listener if not already present
      if (!element._listeners) {
        element._listeners = new Set();
      }
      
      if (!element._listeners.has(eventName)) {
        element.addEventListener(eventName, listener);
        element._listeners.add(eventName);
      }
    }
  }
}

/**
 * Global event listener function that delegates to the appropriate handler
 * @param {Event} event - The DOM event object
 */
function listener(event) {
  const element = event.currentTarget;
  const eventName = event.type;
  
  // Find the handler for this event
  if (element._eventHandlers && element._eventHandlers[eventName]) {
    const handler = element._eventHandlers[eventName];
    
    try {
      // Call the handler with event and enqueue function
      const result = handler(event, element._enqueue);
      
      // If handler returns a non-undefined value, treat it as a message to enqueue
      if (result !== undefined && element._enqueue) {
        element._enqueue(result);
      }
    } catch (error) {
      console.error('Error in event handler:', error);
    }
  }
}

/**
 * Cleans up event listeners and handlers from a DOM element
 * @param {Element} element - The DOM element to clean up
 */
function cleanupEventListeners(element) {
  if (element._listeners) {
    // Remove all event listeners
    element._listeners.forEach(eventName => {
      element.removeEventListener(eventName, listener);
    });
    element._listeners.clear();
  }
  
  // Clear handler references
  if (element._eventHandlers) {
    element._eventHandlers = {};
  }
  
  // Clear enqueue reference
  delete element._enqueue;
}

/**
 * Sets all properties on a DOM element, including event listeners
 * @param {Element} element - The DOM element to set properties on
 * @param {object} properties - Properties object
 * @param {function} enqueue - Function to enqueue messages
 */
function setProperties(element, properties, enqueue) {
  // Store enqueue function on element for event handlers
  element._enqueue = enqueue;
  
  // Set up event listeners first
  setEventListeners(element, properties, enqueue);
  
  // Set regular properties and attributes
  for (const prop in properties) {
    const eventName = getEventName(prop);
    // Skip event handlers as they're handled by setEventListeners
    if (!eventName) {
      setProperty(prop, properties[prop], element);
    }
  }
}

/**
 * Creates a new DOM element from a virtual node
 * @param {object} node - Virtual node to create DOM element from
 * @param {function} enqueue - Function to enqueue messages from event handlers
 * @returns {Element|Text} The created DOM element or text node
 */
function create(node, enqueue) {
  // Handle text nodes
  if (node.text !== undefined) {
    return document.createTextNode(node.text);
  }

  // Handle element nodes
  if (node.tag) {
    const element = document.createElement(node.tag);
    
    // Set properties and event listeners
    if (node.properties && Object.keys(node.properties).length > 0) {
      setProperties(element, node.properties, enqueue);
    }
    
    // Create and append child elements
    if (node.children && node.children.length > 0) {
      node.children.forEach(child => {
        const childElement = create(child, enqueue);
        element.appendChild(childElement);
      });
    }
    
    return element;
  }

  throw new Error('Invalid virtual node: must have either text or tag property');
}

/**
 * Modifies an existing DOM element based on a diff object
 * @param {Element} element - The DOM element to modify
 * @param {object} diff - The diff object describing changes
 * @param {function} enqueue - Function to enqueue messages from event handlers
 */
function modify(element, diff, enqueue) {
  // Handle property changes
  if (diff.properties) {
    // Remove properties
    if (diff.properties.remove && diff.properties.remove.length > 0) {
      diff.properties.remove.forEach(prop => {
        const eventName = getEventName(prop);
        if (eventName) {
          // Remove event handler
          if (element._eventHandlers && element._eventHandlers[eventName]) {
            delete element._eventHandlers[eventName];
          }
          if (element._listeners && element._listeners.has(eventName)) {
            element.removeEventListener(eventName, listener);
            element._listeners.delete(eventName);
          }
        } else {
          // Remove regular property/attribute
          element.removeAttribute(prop);
          if (prop in element) {
            try {
              element[prop] = '';
            } catch (e) {
              // Some properties are read-only, ignore errors
            }
          }
        }
      });
    }

    // Add/update properties
    if (diff.properties.add && Object.keys(diff.properties.add).length > 0) {
      setProperties(element, diff.properties.add, enqueue);
    }
  }

  // Handle child changes
  if (diff.children && diff.children.length > 0) {
    diff.children.forEach((childDiff, index) => {
      apply(element.childNodes[index], [childDiff], enqueue);
    });
  }
}

/**
 * Applies an array of diff operations to a DOM element
 * @param {Element|Text} element - The DOM element to apply diffs to
 * @param {array} diffs - Array of diff objects to apply
 * @param {function} enqueue - Function to enqueue messages from event handlers
 */
function apply(element, diffs, enqueue) {
  if (!Array.isArray(diffs)) {
    diffs = [diffs];
  }

  diffs.forEach((diff, index) => {
    const parent = element ? element.parentNode : null;
    
    switch (diff.type) {
      case 'noop':
        // No operation needed
        break;

      case 'create':
        // Create new element and insert it
        if (parent) {
          const newElement = create(diff.node, enqueue);
          if (element) {
            parent.insertBefore(newElement, element);
          } else {
            parent.appendChild(newElement);
          }
        }
        break;

      case 'remove':
        // Remove element and clean up
        if (element && parent) {
          // Clean up event listeners recursively
          cleanupElementTree(element);
          parent.removeChild(element);
        }
        break;

      case 'replace':
        // Replace element with new one
        if (parent) {
          const newElement = create(diff.node, enqueue);
          if (element) {
            // Clean up old element
            cleanupElementTree(element);
            parent.replaceChild(newElement, element);
          } else {
            parent.appendChild(newElement);
          }
        }
        break;

      case 'modify':
        // Modify existing element
        if (element && element.nodeType === Node.ELEMENT_NODE) {
          modify(element, diff, enqueue);
        }
        break;

      default:
        console.warn('Unknown diff type:', diff.type);
    }
  });
}

/**
 * Recursively cleans up event listeners for an element and all its children
 * @param {Element} element - The DOM element to clean up
 */
function cleanupElementTree(element) {
  if (element.nodeType === Node.ELEMENT_NODE) {
    // Clean up this element
    cleanupEventListeners(element);
    
    // Recursively clean up children
    Array.from(element.children).forEach(child => {
      cleanupElementTree(child);
    });
  }
}

/**
 * State Management and Application Lifecycle
 */

/**
 * Initializes a virtual DOM application with state management
 * @param {*} initialState - The initial application state
 * @param {function} update - Function that takes (state, message, enqueue) and returns new state
 * @param {function} view - Function that takes (state, enqueue) and returns virtual DOM
 * @param {Element} rootElement - The DOM element to render the application into
 * @returns {function} enqueue function for dispatching messages
 */
function init(initialState, update, view, rootElement) {
  // Validate parameters
  if (typeof update !== 'function') {
    throw new Error('Update function is required');
  }
  if (typeof view !== 'function') {
    throw new Error('View function is required');
  }
  if (!rootElement || !rootElement.nodeType) {
    throw new Error('Root element must be a valid DOM element');
  }

  // Application state
  let currentState = initialState;
  let currentVDOM = null;
  let messageQueue = [];
  let isProcessing = false;
  let renderScheduled = false;

  /**
   * Enqueues a message to be processed in the next update cycle
   * @param {*} message - The message to enqueue
   */
  function enqueue(message) {
    messageQueue.push(message);
    
    // Schedule processing if not already scheduled
    if (!isProcessing && !renderScheduled) {
      renderScheduled = true;
      requestAnimationFrame(processMessages);
    }
  }

  /**
   * Processes all queued messages and triggers re-render
   */
  function processMessages() {
    renderScheduled = false;
    
    if (messageQueue.length === 0) {
      return;
    }

    isProcessing = true;
    
    try {
      // Process all messages in sequence
      while (messageQueue.length > 0) {
        const message = messageQueue.shift();
        
        try {
          // Call update function with current state and message
          const newState = update(currentState, message, enqueue);
          
          // Update current state if a new state was returned
          if (newState !== undefined) {
            currentState = newState;
          }
        } catch (error) {
          console.error('Error in update function:', error);
        }
      }
      
      // Render after processing all messages
      render();
      
    } finally {
      isProcessing = false;
      
      // If new messages were enqueued during processing, schedule another cycle
      if (messageQueue.length > 0) {
        renderScheduled = true;
        requestAnimationFrame(processMessages);
      }
    }
  }

  /**
   * Renders the current state to the DOM
   */
  function render() {
    try {
      // Call view function to get new virtual DOM
      const newVDOM = view(currentState, enqueue);
      
      // Validate that view function returned a virtual node
      if (!isValidVirtualNode(newVDOM)) {
        throw new Error('View function must return a valid virtual node');
      }
      
      // Perform initial render or update
      if (currentVDOM === null) {
        // Initial render - create and append to root
        const element = create(newVDOM, enqueue);
        rootElement.appendChild(element);
      } else {
        // Update render - diff and patch
        const diffs = diff(currentVDOM, newVDOM);
        
        // Apply diffs to the first child of root element (our app root)
        if (rootElement.firstChild) {
          apply(rootElement.firstChild, [diffs], enqueue);
        }
      }
      
      // Update current virtual DOM
      currentVDOM = newVDOM;
      
    } catch (error) {
      console.error('Error in render function:', error);
    }
  }

  // Perform initial render
  render();
  
  // Return enqueue function for external use
  return enqueue;
}

// Export functions for use in other modules or browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { 
    h, text, isValidVirtualNode, diff, diffList, diffProperties,
    isAttribute, setProperty, getEventName, setEventListeners, listener, setProperties, cleanupEventListeners,
    create, modify, apply, cleanupElementTree, init
  };
} else if (typeof window !== 'undefined') {
  window.VirtualDOM = { 
    h, text, isValidVirtualNode, diff, diffList, diffProperties,
    isAttribute, setProperty, getEventName, setEventListeners, listener, setProperties, cleanupEventListeners,
    create, modify, apply, cleanupElementTree, init
  };
}
