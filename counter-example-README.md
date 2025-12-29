# Counter Example Application

This is a simple counter application that demonstrates the basic usage of the Virtual DOM library. It showcases the core concepts of virtual DOM creation, state management, and event handling.

## Features

- **Increment/Decrement**: Click the buttons to increase or decrease the counter
- **Reset**: Reset button appears when count is not zero
- **Keyboard Shortcuts**: Use arrow keys or +/- to control the counter, Ctrl+R to reset
- **Responsive Design**: Works on both desktop and mobile devices
- **State Management**: Demonstrates message-based state updates

## Files

- `counter-example.js` - Main application logic
- `counter-example.html` - HTML page to run the example
- `counter-example-test.js` - Unit tests for the application
- `counter-example-README.md` - This documentation

## How to Run

1. Open `counter-example.html` in a web browser
2. The application will automatically initialize and display the counter interface
3. Use the buttons or keyboard shortcuts to interact with the counter

## Code Structure

### State Management

The application uses a simple state object:

```javascript
const initialState = {
  count: 0
};
```

### Message Types

Three message types handle all state changes:

- `INCREMENT` - Increases count by 1
- `DECREMENT` - Decreases count by 1
- `RESET` - Sets count back to 0

### Update Function

The `update` function handles state transitions:

```javascript
function update(state, message, enqueue) {
  switch (message.type) {
    case Messages.INCREMENT:
      return { ...state, count: state.count + 1 };
    // ... other cases
  }
}
```

### View Function

The `view` function renders the UI using virtual DOM:

```javascript
function view(state, enqueue) {
  return h('div', { className: 'counter-app' }, [
    // ... virtual DOM structure
  ]);
}
```

## Key Concepts Demonstrated

1. **Virtual DOM Creation**: Using `h()` for elements and `text()` for text nodes
2. **Event Handling**: onClick handlers that enqueue messages
3. **State Management**: Immutable state updates through the update function
4. **Conditional Rendering**: Reset button only shows when count ≠ 0
5. **Message Flow**: Events → Messages → State Updates → Re-render

## Testing

Run the tests with:

```bash
node counter-example-test.js
```

The tests verify:

- State update logic
- Message handling
- View function output
- Conditional rendering
- State immutability

## Requirements Satisfied

This example satisfies the following requirements from the specification:

- **6.1**: Working counter with increment/decrement buttons
- **6.3**: Immediate response with smooth updates
- **6.4**: Clear, well-commented implementation
- **6.5**: Proper validation and state updates

The counter demonstrates all the core Virtual DOM library features in a simple, understandable way.
