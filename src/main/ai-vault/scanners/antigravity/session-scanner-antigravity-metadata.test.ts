import { describe, expect, it } from 'vitest'
import {
  antigravityMetadataWorkspaces,
  soleWorkspacePath
} from './session-scanner-antigravity-metadata'

describe('soleWorkspacePath', () => {
  it('returns a single workspace URI unchanged', () => {
    expect(soleWorkspacePath(['file:///Users/ada/work/repo'])).toBe('/Users/ada/work/repo')
  })

  it('drops the shared server home and keeps the chat project folder', () => {
    expect(soleWorkspacePath(['file:///data2_122/yaoweizi/PLaID', 'file:///home/yaoweizi'])).toBe(
      '/data2_122/yaoweizi/PLaID'
    )
  })

  it('does not depend on the order of the recorded URIs', () => {
    expect(soleWorkspacePath(['file:///home/yaoweizi', 'file:///data2_122/yaoweizi/PLaID'])).toBe(
      '/data2_122/yaoweizi/PLaID'
    )
  })

  it('keeps genuinely multi-root workspaces unresolved', () => {
    expect(soleWorkspacePath(['file:///child-a', 'file:///child-b'])).toBeUndefined()
    expect(
      soleWorkspacePath(['file:///work/a', 'file:///work/b', 'file:///home/ada'])
    ).toBeUndefined()
  })

  it('drops Windows and WSL home directories too', () => {
    expect(soleWorkspacePath(['file:///C:/work/repo', 'file:///C:/Users/ada'])).toBe(
      'C:\\work\\repo'
    )
    expect(
      soleWorkspacePath([
        'file://wsl.localhost/Ubuntu/home/ada/repo',
        'file://wsl.localhost/Ubuntu/home/ada'
      ])
    ).toBe('\\\\wsl.localhost\\Ubuntu\\home\\ada\\repo')
  })

  it('ignores non-file entries and empty lists', () => {
    expect(soleWorkspacePath([])).toBeUndefined()
    expect(soleWorkspacePath(['https://example.com/repo'])).toBeUndefined()
    expect(soleWorkspacePath(['file:///work/repo', 'https://example.com'])).toBe('/work/repo')
  })
})

describe('antigravityMetadataWorkspaces', () => {
  it('groups an ACP chat under its project when the summary also records the server home', () => {
    const metadata = JSON.stringify({
      conversations: {
        chat: {
          summary: {
            WorkspaceURIs: ['file:///data2_122/yaoweizi/PLaID', 'file:///home/yaoweizi']
          }
        }
      }
    })

    expect(
      antigravityMetadataWorkspaces({
        metadata,
        projects: null,
        lastConversations: null
      }).workspaceUriPathById.get('chat')
    ).toBe('/data2_122/yaoweizi/PLaID')
  })
})
