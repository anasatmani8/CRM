import {
  type ArgumentsHost,
  Catch,
  HttpException,
  Logger,
} from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import type { Request, Response } from 'express';
import { FRONTEND_ORIGIN } from './app.constants.js';

const TEXTS: Record<number, [title: string, text: string]> = {
  400: ['Invalid address', 'Check the address for typing mistakes.'],
  401: ['You are not signed in', 'Sign in to the CRM first, then try again.'],
  403: [
    'You do not have access',
    'Your account is not allowed to see this. If you need it, ask an admin of your organization.',
  ],
  404: [
    'Page not found',
    'This page does not exist, or it is no longer available.',
  ],
  500: [
    'Something went wrong',
    'This is a problem on our side, not something you did. Please try again in a moment.',
  ],
};

// Someone who opens an API address in the browser gets a readable page. The
// frontend and other programs still get JSON, because they do not ask for HTML
// in the Accept header the way the address bar does.
@Catch()
export class BrowserErrorFilter extends BaseExceptionFilter {
  private readonly logger = new Logger(BrowserErrorFilter.name);

  override catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();

    // "json" comes first, so it wins when the client accepts anything
    if (response.headersSent || request.accepts(['json', 'html']) !== 'html') {
      super.catch(exception, host);
      return;
    }

    let status = 500;
    if (exception instanceof HttpException) {
      status = exception.getStatus();
    } else {
      this.logger.error(exception); // the page must not reveal the details
    }
    response
      .status(status)
      .vary('Accept')
      .type('html')
      .send(renderPage(status));
  }
}

// Only fixed texts: putting part of the request in here would allow XSS
function renderPage(status: number): string {
  const [title, text] = TEXTS[status] ?? TEXTS[status < 500 ? 400 : 500];

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>
:root { color-scheme: light dark; font: 16px/1.5 system-ui, 'Segoe UI', Roboto, sans-serif; color: light-dark(#1f2933, #e4e7eb); background: light-dark(#f4f6f8, #14181d) }
main { max-width: 520px; margin: 0 auto; padding: 80px 20px; text-align: center }
h1 { margin: 0 0 12px; font-size: 28px }
p { margin: 0 0 24px }
.code { margin: 0 0 4px; font-weight: 600; color: light-dark(#52606d, #9aa5b1) }
a { padding: 8px 14px; font-size: 14px; border-radius: 6px; text-decoration: none; color: light-dark(#fff, #10151a); background: light-dark(#1d5fa8, #7db4ee) }
</style>
</head>
<body>
<main>
<p class="code">Error ${status}</p>
<h1>${title}</h1>
<p>${text}</p>
<a href="${FRONTEND_ORIGIN}">${status === 401 ? 'Go to sign in' : 'Open the CRM'}</a>
</main>
</body>
</html>`;
}
