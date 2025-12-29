/**
 * Simple tests for the Counter Example Application
 * 
 * These tests verify that the counter application functions correctly
 * by testing the update function and message handling logic.
 */

// Import the counter application components
const { initialState, Messages, update, view } = require('./counter-example.js');

/**
 * Simple test runner
 */
function runTests() {
  console.log('Running Counter Example Tests...\n');
  
  let testsPassed = 0;
  let testsTotal = 0;
  
  function test(description, testFn) {
    testsTotal++;
    try {
      testFn();
      console.log(`✓ ${description}`);
      testsPassed++;
    } catch (error) {
      console.log(`✗ ${description}`);
      console.log(`  Error: ${error.message}`);
    }
  }
  
  function assertEqual(actual, expected, message) {
    if (JSON.stringify(actual) !== JSON.stringify(expected)) {
      throw new Error(`${message}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
    }
  }
  
  function assertTrue(condition, message) {
    if (!condition) {
      throw new Error(message);
    }
  }
  
  // Test initial state
  test('Initial state should have count of 0', () => {
    assertEqual(initialState.count, 0, 'Initial count');
  });
  
  // Test increment functionality
  test('INCREMENT message should increase count by 1', () => {
    const newState = update(initialState, { type: Messages.INCREMENT });
    assertEqual(newState.count, 1, 'Count after increment');
  });
  
  // Test decrement functionality
  test('DECREMENT message should decrease count by 1', () => {
    const state = { count: 5 };
    const newState = update(state, { type: Messages.DECREMENT });
    assertEqual(newState.count, 4, 'Count after decrement');
  });
  
  // Test reset functionality
  test('RESET message should set count to 0', () => {
    const state = { count: 42 };
    const newState = update(state, { type: Messages.RESET });
    assertEqual(newState.count, 0, 'Count after reset');
  });
  
  // Test unknown message handling
  test('Unknown message should return unchanged state', () => {
    const state = { count: 10 };
    const newState = update(state, { type: 'UNKNOWN_MESSAGE' });
    assertEqual(newState, state, 'State should be unchanged for unknown message');
  });
  
  // Test state immutability
  test('Update function should not mutate original state', () => {
    const originalState = { count: 5 };
    const stateCopy = { ...originalState };
    update(originalState, { type: Messages.INCREMENT });
    assertEqual(originalState, stateCopy, 'Original state should not be mutated');
  });
  
  // Test multiple operations
  test('Multiple operations should work correctly', () => {
    let state = initialState;
    
    // Increment 3 times
    state = update(state, { type: Messages.INCREMENT });
    state = update(state, { type: Messages.INCREMENT });
    state = update(state, { type: Messages.INCREMENT });
    assertEqual(state.count, 3, 'Count after 3 increments');
    
    // Decrement once
    state = update(state, { type: Messages.DECREMENT });
    assertEqual(state.count, 2, 'Count after decrement');
    
    // Reset
    state = update(state, { type: Messages.RESET });
    assertEqual(state.count, 0, 'Count after reset');
  });
  
  // Test view function returns valid structure
  test('View function should return valid virtual DOM structure', () => {
    const mockEnqueue = () => {};
    const vdom = view(initialState, mockEnqueue);
    
    assertTrue(vdom.tag === 'div', 'Root element should be a div');
    assertTrue(vdom.properties.className === 'counter-app', 'Root should have counter-app class');
    assertTrue(Array.isArray(vdom.children), 'Root should have children array');
    assertTrue(vdom.children.length > 0, 'Root should have child elements');
  });
  
  // Test view function with different states
  test('View function should reflect different count values', () => {
    const mockEnqueue = () => {};
    
    // Test with count 0
    const vdom0 = view({ count: 0 }, mockEnqueue);
    const countText0 = findCountText(vdom0);
    assertTrue(countText0.includes('0'), 'Should display count 0');
    
    // Test with positive count
    const vdom5 = view({ count: 5 }, mockEnqueue);
    const countText5 = findCountText(vdom5);
    assertTrue(countText5.includes('5'), 'Should display count 5');
    
    // Test with negative count
    const vdomNeg = view({ count: -3 }, mockEnqueue);
    const countTextNeg = findCountText(vdomNeg);
    assertTrue(countTextNeg.includes('-3'), 'Should display count -3');
  });
  
  // Helper function to find count text in virtual DOM
  function findCountText(vdom) {
    function searchNode(node) {
      if (node.text !== undefined) {
        return node.text;
      }
      if (node.children) {
        for (const child of node.children) {
          const result = searchNode(child);
          if (result) {
            return result;
          }
        }
      }
      return '';
    }
    
    function findAllText(node) {
      let allText = '';
      if (node.text !== undefined) {
        allText += node.text;
      }
      if (node.children) {
        for (const child of node.children) {
          allText += findAllText(child);
        }
      }
      return allText;
    }
    
    return findAllText(vdom);
  }
  
  // Test reset button visibility
  test('Reset button should only appear when count is not 0', () => {
    const mockEnqueue = () => {};
    
    // With count 0, no reset button
    const vdom0 = view({ count: 0 }, mockEnqueue);
    const hasResetButton0 = hasResetButton(vdom0);
    assertTrue(!hasResetButton0, 'Reset button should not appear when count is 0');
    
    // With non-zero count, reset button should appear
    const vdom5 = view({ count: 5 }, mockEnqueue);
    const hasResetButton5 = hasResetButton(vdom5);
    assertTrue(hasResetButton5, 'Reset button should appear when count is not 0');
  });
  
  // Helper function to check for reset button
  function hasResetButton(vdom) {
    function searchForResetButton(node) {
      if (node.tag === 'button' && node.properties && node.properties.className && 
          node.properties.className.includes('btn-reset')) {
        return true;
      }
      if (node.children) {
        return node.children.some(child => searchForResetButton(child));
      }
      return false;
    }
    return searchForResetButton(vdom);
  }
  
  // Print test results
  console.log(`\nTest Results: ${testsPassed}/${testsTotal} tests passed`);
  
  if (testsPassed === testsTotal) {
    console.log('🎉 All tests passed!');
    return true;
  } else {
    console.log('❌ Some tests failed');
    return false;
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  const success = runTests();
  process.exit(success ? 0 : 1);
}

module.exports = { runTests };