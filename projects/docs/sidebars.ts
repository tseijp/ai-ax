import type { SidebarsConfig } from '@docusaurus/plugin-content-docs'

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

/**
 * Creating a sidebar enables you to:
 - create an ordered group of docs
 - render a sidebar for each doc of that group
 - provide next/previous navigation

 The sidebars can be generated from the filesystem, or explicitly defined here.

 Create as many sidebars as you want.
 */
const sidebars: SidebarsConfig = {
        site: [
                { type: 'doc', id: 'index', label: 'Folder', className: 'ax-brand ax-icon-folder' },
                { type: 'doc', id: 'service/designer', label: 'Designer', className: 'ax-icon-web' },
                { type: 'doc', id: 'service/planner', label: 'Planner', className: 'ax-icon-calendar' },
                { type: 'doc', id: 'service/player', label: 'Player', className: 'ax-icon-audio' },
                { type: 'doc', id: 'service/recorder', label: 'Recorder', className: 'ax-icon-kanban' },
                { type: 'doc', id: 'service/reporter', label: 'Reporter', className: 'ax-icon-slide' },
        ],
}

export default sidebars
