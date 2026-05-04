from flask import Flask, render_template, request, jsonify
from simulacion import simular

app = Flask(__name__)


@app.route('/')
def index():
    """Sirve la página principal del frontend."""
    return render_template('index.html')


@app.route('/simular', methods=['POST'])
def run_simulation():
    """Recibe parámetros JSON, ejecuta la simulación y retorna resultados."""
    params = request.get_json()
    try:
        resultado = simular(params)
        return jsonify({'status': 'ok', 'filas': resultado, 'total': len(resultado)})
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 400


if __name__ == '__main__':
    app.run(debug=True, port=5000)
