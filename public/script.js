document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatBox = document.getElementById('chat-box');

    /**
     * Appends a message to the chat box.
     * @param {string} message - The message content.
     * @param {'user' | 'bot'} sender - The sender of the message.
     * @returns {HTMLElement} The message element that was appended.
     */
    const appendMessage = (message, sender) => {
        const messageElement = document.createElement('div');
        messageElement.classList.add('chat-message', `${sender}-message`);
        messageElement.textContent = message;
        chatBox.appendChild(messageElement);
        // Scroll to the bottom of the chat box
        chatBox.scrollTop = chatBox.scrollHeight;
        return messageElement;
    };

    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const userMessage = userInput.value.trim();
        if (!userMessage) {
            return;
        }

        // Add user's message to the chat box
        appendMessage(userMessage, 'user');

        // Clear the input field
        userInput.value = '';

        // Show a temporary "Thinking..." message
        const thinkingMessageElement = appendMessage('Thinking...', 'bot');

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    // The backend expects an array of messages for context,
                    // but for a simple 1-to-1 chat, we send just the current message.
                    messages: [{ role: 'user', content: userMessage }],
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to get response from server.');
            }

            const data = await response.json();

            if (data && data.result) {
                // Replace "Thinking..." with the actual AI response
                thinkingMessageElement.textContent = data.result;
            } else {
                thinkingMessageElement.textContent = 'Sorry, no response received.';
            }
        } catch (error) {
            console.error('Error:', error);
            // Update the message element to show the error
            thinkingMessageElement.textContent = 'Failed to get response from server.';
        }
    });
});