/**
 * Basic tests for virtual DOM node creation functions
 */

// Import the functions (works in Node.js environment)
const { h, text, isValidVirtualNode } = require('./virtual-dom.js');

function runTests() {
  console.log('Running Virtual DOM Tests...\n');

  // Test 1: Basic element node creation
  console.log('Test 1: Basic element node creation');
  try {
    const div = h('div');
    console.log('✓ Created basic div element:', div);
    console.log('✓ Has correct structure:', div.tag === 'div' && Array.isArray(div.children) && typeof div.properties === 'object');
  } catch (error) {
    console.log('✗ Failed:', error.message);
  }

  // Test 2: Element with properties
  console.log('\nTest 2: Element with properties');
  try {
    const button = h('button', { className: 'btn', disabled: true });
    console.log('✓ Created button with properties:', button);
    console.log('✓ Properties set correctly:', button.properties.className === 'btn' && button.properties.disabled === true);
  } catch (error) {
    console.log('✗ Failed:', error.message);
  }

  // Test 3: Text node creation
  console.log('\nTest 3: Text node creation');
  try {
    const textNode = text('Hello World');
    console.log('✓ Created text node:', textNode);
    console.log('✓ Has correct structure:', textNode.text === 'Hello World' && !textNode.hasOwnProperty('tag'));
  } catch (error) {
    console.log('✗ Failed:', error.message);
  }

  // Test 4: Element with children
  console.log('\nTest 4: Element with children');
  try {
    const paragraph = h('p', {}, [text('Hello '), text('World!')]);
    console.log('✓ Created paragraph with text children:', paragraph);
    console.log('✓ Children are valid:', paragraph.children.length === 2 && paragraph.children[0].text === 'Hello ');
  } catch (error) {
    console.log('✗ Failed:', error.message);
  }

  // Test 5: Nested elements
  console.log('\nTest 5: Nested elements');
  try {
    const nested = h('div', { className: 'container' }, [
      h('h1', {}, [text('Title')]),
      h('p', {}, [text('Content')])
    ]);
    console.log('✓ Created nested structure:', nested);
    console.log('✓ Nested structure is valid:', nested.children[0].tag === 'h1' && nested.children[1].tag === 'p');
  } catch (error) {
    console.log('✗ Failed:', error.message);
  }

  // Test 6: Validation - invalid tag
  console.log('\nTest 6: Validation - invalid tag');
  try {
    h('');
    console.log('✗ Should have thrown error for empty tag');
  } catch (error) {
    console.log('✓ Correctly rejected empty tag:', error.message);
  }

  // Test 7: Validation - invalid properties
  console.log('\nTest 7: Validation - invalid properties');
  try {
    h('div', 'invalid');
    console.log('✗ Should have thrown error for invalid properties');
  } catch (error) {
    console.log('✓ Correctly rejected invalid properties:', error.message);
  }

  // Test 8: Validation - invalid children
  console.log('\nTest 8: Validation - invalid children');
  try {
    h('div', {}, 'invalid');
    console.log('✗ Should have thrown error for invalid children');
  } catch (error) {
    console.log('✓ Correctly rejected invalid children:', error.message);
  }

  // Test 9: Validation - invalid child node
  console.log('\nTest 9: Validation - invalid child node');
  try {
    h('div', {}, [{ invalid: 'node' }]);
    console.log('✗ Should have thrown error for invalid child node');
  } catch (error) {
    console.log('✓ Correctly rejected invalid child node:', error.message);
  }

  // Test 10: Text with number content
  console.log('\nTest 10: Text with number content');
  try {
    const numberText = text(42);
    console.log('✓ Created text node with number:', numberText);
    console.log('✓ Number converted to string:', numberText.text === '42');
  } catch (error) {
    console.log('✗ Failed:', error.message);
  }

  console.log('\nAll tests completed!');
}

// Run the tests
runTests();