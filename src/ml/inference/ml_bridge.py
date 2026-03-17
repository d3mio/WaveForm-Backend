import sys
import os
import json

# Add the Waveform-1.0 root path to sys.path so we can import the ML engine directly
WAVEFORM_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../../../../Waveform-1.0"))
sys.path.append(WAVEFORM_ROOT)

try:
    from dashboard.ml_engine import MLEngine
    engine = MLEngine()
except Exception as e:
    # Exit gracefully if the model or engine fails to load
    print(json.dumps({"error": f"Failed to load ML Engine: {e}"}))
    sys.exit(1)

def run():
    # Signal to Node.js that the engine is loaded and ready
    print(json.dumps({"status": "ready"}))
    sys.stdout.flush()

    # Infinite loop awaiting JSON payload strings via stdin
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
            
        try:
            bands_dict = json.loads(line)
            # Run inference block synchronously
            prediction = engine.predict(bands_dict)
            # Dump output as a single JSON line
            print(json.dumps(prediction))
            sys.stdout.flush()
        except Exception as e:
            # Output error object gracefully to prevent bridge crash
            print(json.dumps({"error": str(e)}))
            sys.stdout.flush()

if __name__ == "__main__":
    run()
