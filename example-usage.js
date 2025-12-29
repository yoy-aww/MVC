/**
 * Example usage of the Virtual DOM library
 * Demonstrates how to create virtual DOM structures
 */

const { h, text } = require('./virtual-dom.js');

console.log('Virtual DOM Library Usage Examples\n');

// Example 1: Simple button
console.log('Example 1: Simple button');
const button = h('button', { 
  className: 'btn btn-primary', 
  onClick: () => console.log('clicked') 
}, [
  text('Click Me')
]);
console.log(JSON.stringify(button, null, 2));

// Example 2: Form with input
console.log('\nExample 2: Form with input');
const form = h('form', { className: 'user-form' }, [
  h('label', { htmlFor: 'username' }, [text('Username:')]),
  h('input', { 
    type: 'text', 
    id: 'username', 
    placeholder: 'Enter username' 
  }),
  h('button', { type: 'submit' }, [text('Submit')])
]);
console.log(JSON.stringify(form, null, 2));

// Example 3: Complex nested structure
console.log('\nExample 3: Complex nested structure');
const app = h('div', { className: 'app' }, [
  h('header', { className: 'header' }, [
    h('h1', {}, [text('My App')]),
    h('nav', {}, [
      h('ul', {}, [
        h('li', {}, [h('a', { href: '/' }, [text('Home')])]),
        h('li', {}, [h('a', { href: '/about' }, [text('About')])])
      ])
    ])
  ]),
  h('main', { className: 'content' }, [
    h('section', {}, [
      h('h2', {}, [text('Welcome')]),
      h('p', {}, [text('This is a virtual DOM example.')])
    ])
  ])
]);
console.log(JSON.stringify(app, null, 2));