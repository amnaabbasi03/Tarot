const https = require('https');
const axios = require('axios');
const { logger: log } = require('../utils/log/index');

async function callTarroAISSE(payload, streamRes = null) {
  try {
    log.info('🔍 Starting SSE request to Tarro AI');
    const agent = new https.Agent({
      rejectUnauthorized: false,
      servername: '', // Disable SNI for IP-based HTTPS
    });

    log.debug(`Payload: ${JSON.stringify(payload)}`);

    const response = await axios.post(
      'https://llm.tarroai.online/api/v1/tarot/ask-sse',
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream',
          Authorization: `Bearer tarro-secret-key-123`,
        },
        httpsAgent: agent,
        responseType: 'stream',
      },
    );

    if (response.status !== 200) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    log.info('✅ Connection established, reading stream...');
    const stream = response.data;
    let finalText = '';

    // Axios returns a Node.js readable stream, not a web ReadableStream
    stream.on('data', (chunk) => {
      const chunkStr = chunk.toString();

      // Process SSE lines
      chunkStr.split('\n').forEach((line) => {
        if (line.startsWith('data:')) {
          const jsonStr = line.replace('data:', '').trim();

          try {
            const parsed = JSON.parse(jsonStr);

            if (parsed.delta) {
              finalText += parsed.delta;

              // If streaming to frontend, send the delta immediately
              if (streamRes) {
                streamRes.write(
                  `data: ${JSON.stringify({ delta: parsed.delta })}\n\n`,
                );
              }
            }
          } catch (e) {
            log.warn(`⚠️ Error parsing SSE line: ${e.message}`);
          }
        }
      });
    });

    // Wait for stream to finish
    await new Promise((resolve, reject) => {
      stream.on('end', () => {
        log.info('✅ Stream finished');
        resolve();
      });
      stream.on('error', (err) => {
        log.error(`❌ Stream error: ${err.message}`);
        reject(err);
      });
    });

    log.info('✅ SSE processing complete');
    return finalText;
  } catch (error) {
    log.error(`❌ Error in callTarroAISSE: ${error}`);
    throw error; // Re-throw to be handled by the caller
  }
}

module.exports = { callTarroAISSE };
