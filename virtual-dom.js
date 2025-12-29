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
      throw new Error(`Invalid child node at index ${index}. Child must be a virtual node created with h() or text()`);
    }
  });

  return {
    tag: tag.trim(),
    properties,
    children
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
    text: String(content)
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
    return typeof node.text === 'string' && 
           !node.hasOwnProperty('tag') && 
           !node.hasOwnProperty('properties') && 
           !node.hasOwnProperty('children');
  }

  // Check if it's an element node
  if (node.hasOwnProperty('tag')) {
    return typeof node.tag === 'string' &&
           node.tag.trim() !== '' &&
           typeof node.properties === 'object' &&
           node.properties !== null &&
           Array.isArray(node.children) &&
           !node.hasOwnProperty('text');
  }

  return false;
}

// Export functions for use in other modules or browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { h, text, isValidVirtualNode };
} else if (typeof window !== 'undefined') {
  window.VirtualDOM = { h, text, isValidVirtualNode };
}