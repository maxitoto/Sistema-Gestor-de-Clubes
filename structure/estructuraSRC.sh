#!/bin/bash

# === CONFIGURACIÓN ===
SCRIPT_DIR="."
DIR="./packages/supabase/functions"
OUTPUT="./supabase-functions.txt"
SKIP="docs|examples|tests|esquema|.pio"
FULL_PATTERNS="config.toml"
TRUNCATE_AFTER=999999999
SHOW_LINES=0

# === VALIDAR QUE EL DIRECTORIO EXISTA ===
if [ -z "$DIR" ] || [ ! -d "$DIR" ]; then
  echo "❌ Error: No se encontró el directorio."
  echo "   Ruta buscada: $SCRIPT_DIR/../src"
  echo "   Script ejecutado desde: $SCRIPT_DIR"
  exit 1
fi

echo "Analizando: $DIR"

# === SCRIPT ===
find "$DIR" -type f \
  -not -name "$(basename "$OUTPUT")" \
  -not -name "*.md" \
  -not -name "README.md" \
  -not -path "*/.*" \
  -not -path "*/node_modules/*" \
  -not -path "*/dist/*" \
  -not -name "*.lockb" \
  -not -name "*.lock" \
  -not -name "*.png" \
  -not -name "*.ico" \
  -not -name "diagram.json" \
  -not -name "wokwi-project.txt" \
  -not -name "wokwigw-darwin" \
  -not -name "package-lock.json" \
  -not -name "migration" \
  -not -name ".vscode" \
  | sort | while IFS= read -r f; do

  echo "===== $f ====="

  if [ -n "$SKIP" ] && echo "$f" | grep -qiE "$SKIP"; then
    echo "[SALTADO]"
  else
    lines=$(wc -l < "$f" 2>/dev/null | tr -d ' ')
    if [ -z "$lines" ]; then
      echo "[BINARY O ILEGIBLE]"
    else
      if [ -n "$FULL_PATTERNS" ] && echo "$f" | grep -qiE "$FULL_PATTERNS"; then
        nl -ba -w 5 -s '  ' "$f"
      elif [ "$lines" -gt "$TRUNCATE_AFTER" ]; then
        head -n "$SHOW_LINES" "$f" | nl -ba -w 5 -s '  '
        echo "..."
      else
        nl -ba -w 5 -s '  ' "$f"
      fi
    fi
  fi
  echo
done > "$OUTPUT"

# === VERIFICAR QUE NO ESTÉ VACÍO ===
if [ ! -s "$OUTPUT" ]; then
  echo "❌ El archivo de salida quedó vacío."
  echo "   Ruta de salida: $OUTPUT"
  echo "   Directorio analizado: $DIR"
  echo "   Posible causa: no hay archivos que coincidan con los filtros."
  exit 1
fi

echo "✅ Estructura guardada en $OUTPUT"