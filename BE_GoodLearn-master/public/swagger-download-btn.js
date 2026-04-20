// Custom JS to add Download OpenAPI button to Swagger UI
window.addEventListener('load', function() {
    // Wait for Swagger to render
    setTimeout(function() {
        // Find the topbar
        var topbar = document.querySelector('.swagger-ui .topbar');
        if (!topbar) return;

        // Create download button
        var downloadBtn = document.createElement('a');
        downloadBtn.href = '/api-docs/download';
        downloadBtn.download = 'openapi.json';
        downloadBtn.className = 'download-openapi-btn';
        downloadBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg> Download OpenAPI';
        downloadBtn.style.cssText = `
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 6px 14px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            border-radius: 6px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            text-decoration: none;
            margin-left: 10px;
            transition: all 0.3s ease;
            box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
        `;
        downloadBtn.onmouseover = function() {
            this.style.transform = 'translateY(-2px)';
            this.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.5)';
        };
        downloadBtn.onmouseout = function() {
            this.style.transform = 'translateY(0)';
            this.style.boxShadow = '0 2px 8px rgba(102, 126, 234, 0.3)';
        };

        // Add button to topbar
        topbar.appendChild(downloadBtn);

        // Also add a floating button in the bottom-right corner
        var floatingBtn = document.createElement('a');
        floatingBtn.href = '/api-docs/download';
        floatingBtn.download = 'openapi.json';
        floatingBtn.className = 'floating-download-btn';
        floatingBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>';
        floatingBtn.style.cssText = `
            position: fixed;
            bottom: 30px;
            right: 30px;
            width: 56px;
            height: 56px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            text-decoration: none;
            box-shadow: 0 4px 16px rgba(102, 126, 234, 0.4);
            transition: all 0.3s ease;
            z-index: 9999;
            cursor: pointer;
        `;
        floatingBtn.onmouseover = function() {
            this.style.transform = 'scale(1.1)';
            this.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.6)';
        };
        floatingBtn.onmouseout = function() {
            this.style.transform = 'scale(1)';
            this.style.boxShadow = '0 4px 16px rgba(102, 126, 234, 0.4)';
        };
        floatingBtn.title = 'Download OpenAPI JSON for Postman Import';

        // Add tooltip
        var tooltip = document.createElement('div');
        tooltip.textContent = 'Download OpenAPI for Postman';
        tooltip.style.cssText = `
            position: fixed;
            bottom: 95px;
            right: 30px;
            background: #1f2937;
            color: white;
            padding: 8px 12px;
            border-radius: 6px;
            font-size: 12px;
            font-weight: 500;
            white-space: nowrap;
            opacity: 0;
            transition: opacity 0.3s ease;
            pointer-events: none;
            z-index: 9999;
        `;
        floatingBtn.onmouseenter = function() {
            tooltip.style.opacity = '1';
        };
        floatingBtn.onmouseleave = function() {
            tooltip.style.opacity = '0';
        };

        document.body.appendChild(floatingBtn);
        document.body.appendChild(tooltip);

    }, 1000);
});
