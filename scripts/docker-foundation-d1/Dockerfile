# Operator-only D1 proof recipe. Factory never builds/pulls this image at runtime.
# Context is prepared from the frozen public artifact lock; no host auth/config is copied.
FROM sha256:baa1e9f114af18f0e8164f333eadde0e0502b4449a2fb7687bd7b42e58f8dc2f
USER root
# Remove the base's unrelated project and user homes from the container-visible filesystem.
RUN rm -rf /app /root /home/node && mkdir -p /workspace /session /credentials /artifacts /home/node \
    && chown 1000:1000 /workspace /session /credentials /artifacts /home/node
COPY runtime/ /opt/factory-proof/runtime/
COPY native/ /opt/factory-proof/native/
COPY capabilities.mjs /opt/factory-proof/runtime/capabilities.mjs
RUN ln -s /opt/factory-proof/runtime/node_modules/@anthropic-ai/claude-code-linux-x64/claude /usr/local/bin/claude \
    && ln -s /opt/factory-proof/runtime/node_modules/.bin/pi /usr/local/bin/pi \
    && ln -s /opt/factory-proof/native/fd/fd /usr/local/bin/fd \
    && ln -s /opt/factory-proof/native/rg/rg /usr/local/bin/rg
USER 1000:1000
WORKDIR /workspace
# Tests override --entrypoint explicitly; no base/project entrypoint is executed.
ENTRYPOINT ["/usr/bin/env", "-i", "PATH=/usr/local/bin:/usr/bin:/bin", "HOME=/session/home", "TMPDIR=/tmp", "PI_CODING_AGENT_DIR=/session/pi", "PI_OFFLINE=1", "CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1", "DISABLE_AUTOUPDATER=1", "/usr/local/bin/node", "/opt/factory-proof/runtime/capabilities.mjs"]
