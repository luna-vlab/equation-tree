import React from 'react'
import { githubProfile, repositoryUrl, socials } from './links.js'

// Compact monochrome icons, embedded so the viewer works offline.
function Icon({ name }) {
  let content
  switch (name) {
    case 'github':
      content = <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.86c-2.78.6-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03a9.6 9.6 0 0 1 5 0c1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" fill="currentColor" stroke="none" />
      break
    case 'instagram':
      content = <><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.7" r=".9" fill="currentColor" stroke="none"/></>
      break
    case 'tiktok':
      content = <path d="M14 2h3c.4 2.8 2 4.4 5 4.7v3.2a9 9 0 0 1-5-1.5v7.2a6.5 6.5 0 1 1-6.5-6.5h1v3.3h-1a3.2 3.2 0 1 0 3.5 3.2z" fill="currentColor" stroke="none"/>
      break
    case 'youtube':
      content = <><rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="m10 9 5 3-5 3z" fill="currentColor" stroke="none"/></>
      break
    case 'facebook':
      content = <path d="M14 22v-9h3l.5-3H14V8c0-1 .3-2 2-2h2V3.2A20 20 0 0 0 15 3c-3 0-5 1.8-5 5v2H7v3h3v9z" fill="currentColor" stroke="none"/>
      break
    case 'external':
      content = <path d="M7 17 17 7M7 7h10v10"/>
      break
  }
  return <svg className="link-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">{content}</svg>
}

export default function Footer() {
  return <footer className="panel-footer">
    <a className="source-link" href={repositoryUrl || githubProfile} target="_blank" rel="noopener noreferrer">
      <Icon name="github"/>
      <span>{repositoryUrl ? 'View source code' : 'GitHub · source coming soon'}</span>
      <Icon name="external"/>
    </a>
    <nav className="social-nav" aria-label="Luna v Lab social links">
      <p>Follow for more engineering content</p>
      <div className="social-grid">
        {socials.map(({name, icon, url}) => <a key={name} href={url} target="_blank" rel="noopener noreferrer">
          <Icon name={icon}/><span>{name}</span>
        </a>)}
      </div>
    </nav>
  </footer>
}
