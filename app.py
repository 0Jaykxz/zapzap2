from flask import Flask, render_template, request, jsonify
from time import time
from datetime import datetime

app = Flask(__name__)

MESSAGES = []
MAX_MESSAGES = 200

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/messages', methods=['GET'])
def get_messages():
    since = float(request.args.get('since', 0))
    filtered = [m for m in MESSAGES if m['ts'] > since]
    return jsonify(filtered)

@app.route('/messages', methods=['POST'])
def post_message():
    data = request.get_json(force=True)
    user = data.get('user', 'Anon')[:32]
    text = data.get('text', '').strip()[:1000]
    if not text:
        return jsonify({'error': 'mensagem vazia'}), 400
    msg = {
        'user': user,
        'text': text,
        'ts': time(),
        'when': datetime.utcnow().isoformat() + 'Z'
    }
    MESSAGES.append(msg)
    if len(MESSAGES) > MAX_MESSAGES:
        del MESSAGES[0: len(MESSAGES) - MAX_MESSAGES]
    return jsonify(msg), 201

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)