import { ZipDownloadAdapter } from './zip-download'
import type { PlatformMeta } from '../../types'

/** Hugo：生成 Markdown + 图片文件包，由用户放到自己的站点。 */
export class HugoAdapter extends ZipDownloadAdapter {
  readonly meta: PlatformMeta = {
    id: 'hugo',
    name: 'Hugo',
    icon: 'https://sync.zhongke.co/assets/logos/hugo.png',
    homepage: '',
    capabilities: ['article'],
  }
}
