// lens/python.js — Code Lens entries for Python. One entry per word or symbol.
// t = how it looks in code · g = group in the Python gym · d = what it does · ex = a tiny runnable example.
// Add entries here as lessons introduce them (at most two new code concepts per lesson).
(function () {
  'use strict';
  const E = window.E;
  E.lensGroups = {
    names: { en: 'Names and values', es: 'Nombres y valores' },
    lists: { en: 'Lists', es: 'Listas' },
    funcs: { en: 'Functions', es: 'Funciones' },
    tools: { en: 'Built-in tools', es: 'Herramientas integradas' },
    loops: { en: 'Loops', es: 'Ciclos' },
    maths: { en: 'Arithmetic', es: 'Aritmética' }
  };
  E.lensData = { python: {
    assign: { t: '=', g: 'names', ex: 'bpm = 128\nprint(bpm)',
      d: { en: 'Assignment. Stores the value on the right under the name on the left. It does not mean “equals”.', es: 'Asignación. Guarda el valor de la derecha con el nombre de la izquierda. No significa “igual a”.' } },
    index: { t: '[ ]', g: 'lists', ex: 'tempos = [92, 104, 128]\nprint(tempos[0])\nprint(tempos[2])',
      d: { en: 'Square brackets. On their own they build a list: values in a row, in order. Right after a name they read one item by its position, and positions start at 0.', es: 'Corchetes. Solos construyen una lista (list): valores en fila, en orden. Pegados a un nombre leen un elemento por su posición, y las posiciones empiezan en 0.' } },
    len: { t: 'len(x)', g: 'lists', ex: 'tempos = [92, 104, 128]\nprint(len(tempos))',
      d: { en: 'Built-in function. Counts the items in a list. The last position is always one less than this number.', es: 'Función integrada. Cuenta los elementos de una lista. La última posición siempre es este número menos uno.' } },
    def: { t: 'def', g: 'funcs', ex: 'def double(x):\n    return x * 2\n\nprint(double(4))',
      d: { en: 'Starts the definition of a function: a named recipe you can run later. After <code>def</code> come the name, the inputs in brackets, and a colon. The indented lines below are the recipe.', es: 'Inicia la definición de una función: una receta con nombre que puedes correr después. Después de <code>def</code> van el nombre, las entradas entre paréntesis y dos puntos. Las líneas con sangría de abajo son la receta.' } },
    'return': { t: 'return', g: 'funcs', ex: 'def add_one(x):\n    return x + 1\n\nprint(add_one(9))',
      d: { en: 'Ends the function and hands a value back to whoever called it. Without <code>return</code>, a function gives back nothing (<code>None</code>).', es: 'Termina la función y entrega un valor a quien la llamó. Sin <code>return</code>, la función no devuelve nada (<code>None</code>).' } },
    print: { t: 'print(…)', g: 'tools', ex: 'print("tempo", 128)',
      d: { en: 'Built-in function. Shows whatever is inside the brackets on screen. Several values are separated by spaces.', es: 'Función integrada. Muestra en pantalla lo que esté entre paréntesis. Varios valores salen separados por espacios.' } },
    mul: { t: '*', g: 'maths', ex: 'print(3 * 2)',
      d: { en: 'Multiplication. Python uses the asterisk, because × is not on the keyboard.', es: 'Multiplicación. Python usa el asterisco porque × no está en el teclado.' } },
    add: { t: '+', g: 'maths', ex: 'print(6 + 1)',
      d: { en: 'Addition. Multiplication and division happen first, as in school maths.', es: 'Suma. La multiplicación y la división van primero, como en la escuela.' } },
    sub: { t: '-', g: 'maths', ex: 'print(128 - 8)',
      d: { en: 'Subtraction.', es: 'Resta.' } },
    div: { t: '/', g: 'maths', ex: 'print(600 / 5)\nprint(7 / 2)',
      d: { en: 'Division. The result always has a decimal point, even when it comes out whole: 600 / 5 is 120.0.', es: 'División. El resultado siempre lleva punto decimal, aunque salga entero: 600 / 5 es 120.0.' } },
    'for': { t: 'for', g: 'loops', ex: 'for step in range(3):\n    print(step)',
      d: { en: 'Starts a loop: run the indented lines below once for each item, in order. The name after <code>for</code> holds the current item on each pass.', es: 'Inicia un ciclo (loop): corre las líneas con sangría de abajo una vez por cada elemento, en orden. El nombre que va después de <code>for</code> guarda el elemento actual en cada vuelta.' } },
    'in': { t: 'in', g: 'loops', ex: 'for note in ["C", "E", "G"]:\n    print(note)',
      d: { en: 'Used with <code>for</code>: take the items one at a time from what follows.', es: 'Va con <code>for</code>: toma los elementos uno por uno de lo que sigue.' } },
    range: { t: 'range(n)', g: 'loops', ex: 'for i in range(4):\n    print(i)',
      d: { en: 'Built-in function. Produces the whole numbers from 0 up to, and not including, n.', es: 'Función integrada. Produce los enteros desde 0 hasta n, sin incluir n.' } },
    round: { t: 'round(x, n)', g: 'tools', ex: 'print(round(3.14159, 2))',
      d: { en: 'Built-in function. Rounds x to n decimal places so the output stays readable.', es: 'Función integrada. Redondea x a n decimales para que la salida sea legible.' } }
  } };
})();
