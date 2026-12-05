import Echo from 'laravel-echo';
import Pusher from 'pusher-js';
import api from './api';

window.Pusher = Pusher;

const host = import.meta.env.VITE_REVERB_HOST || window.location.hostname;
const port = Number(import.meta.env.VITE_REVERB_PORT) || 8085;
const apiPort = import.meta.env.VITE_API_PORT || '8000';
const protocol = window.location.protocol === 'https:' ? 'https:' : 'http:';
const scheme = import.meta.env.VITE_REVERB_SCHEME || (protocol === 'https:' ? 'https' : 'http');
const useTLS = scheme === 'https';
const hostname = window.location.hostname;

// dynamic authEndpoint pointing explicitly to Laravel backend
const authEndpoint = hostname && hostname !== 'localhost' && hostname !== '127.0.0.1'
    ? `${protocol}//${hostname}:${apiPort}/broadcasting/auth`
    : `${protocol}//localhost:${apiPort}/broadcasting/auth`;

const echo = new Echo({
    broadcaster: 'reverb',
    key: import.meta.env.VITE_REVERB_APP_KEY,
    wsHost: host,
    wsPort: port,
    wssPort: port,
    forceTLS: useTLS,
    enabledTransports: useTLS ? ['ws', 'wss'] : ['ws'],
    disableStats: true,
    authEndpoint: authEndpoint,
    authorizer: (channel, _options) => {
        return {
            authorize: (socketId, callback) => {
                const payload = {
                    socket_id: socketId,
                    channel_name: channel.name
                };

                // Try /api/v1/broadcasting/auth first (Sanctum stateful SPA scoped), fallback to /broadcasting/auth
                api.post('/broadcasting/auth', payload)
                    .then(response => {
                        callback(false, response.data);
                    })
                    .catch(error => {
                        if (error.response?.status === 404) {
                            return api.post(authEndpoint, payload)
                                .then(response => callback(false, response.data))
                                .catch(fallbackErr => {
                                    console.error('WebSocket broadcasting auth error (fallback):', fallbackErr);
                                    callback(true, fallbackErr);
                                });
                        }
                        console.error('WebSocket broadcasting auth error:', error);
                        callback(true, error);
                    });
            }
        };
    }
});

export const leaveAllEchoChannels = () => {
    const channels = echo?.connector?.channels;
    if (!channels) return;

    Object.keys(channels).forEach((channelName) => {
        echo.leaveChannel(channelName);
    });
};

export default echo;