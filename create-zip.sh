#!/bin/bash
cd /home/user/project
zip -r chunmun-fashion.zip \
  src/ \
  public/ \
  index.html \
  package.json \
  tsconfig.json \
  vite.config.ts \
  .env.example \
  -x "*/node_modules/*" -x "*/dist/*"
