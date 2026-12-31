
                        (() => {
                          const form = document.getElementById('listing-review');
                          const message = form.querySelector('[role=status]');
                          form.addEventListener('submit', event => {
                            event.preventDefault();
                            const hints = {Blue:'Blue meets all the file rules.',Red:'Check the red pack price.',Green:'Compare the two NB02 entries.',Black:'Check the black photo name.',Yellow:'Look for an empty quantity.'};
                            const errors = Array.from(form.querySelectorAll('input')).filter(el => el.checked !== (el.value !== 'Blue'));
                            message.textContent = errors.length ? (5-errors.length) + ' of 5 decisions correct. ' + errors.map(el => hints[el.value]).join(' ') : '5 of 5 correct. Only blue passes the incoming file checks. Now correct the four held rows.';
                          });
                          form.addEventListener('reset', () => {message.textContent = ''});
                        })();
                        