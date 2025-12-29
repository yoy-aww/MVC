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

// Export functions for use in other modules or browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { h, text, isValidVirtualNode, diff, diffList, diffProperties };
} else if (typeof window !== 'undefined') {
  window.VirtualDOM = { h, text, isValidVirtualNode, diff, diffList, diffProperties };
}
