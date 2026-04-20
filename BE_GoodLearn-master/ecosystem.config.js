// ecosystem.config.js
module.exports = {
    apps: [
        {
            name: 'my-app',
            script: 'app.js',
            instances: 'max',
            exec_mode: 'cluster',
            watch: false,
            max_memory_restart: '300M',
            env: {
                NODE_ENV: 'production',
            },
        },
    ],
};
