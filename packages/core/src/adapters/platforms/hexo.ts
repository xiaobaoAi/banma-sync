import { ZipDownloadAdapter } from './zip-download'
import type { PlatformMeta } from '../../types'

/** Hexo：生成 Markdown + 图片文件包，由用户放到自己的站点。 */
export class HexoAdapter extends ZipDownloadAdapter {
  readonly meta: PlatformMeta = {
    id: 'hexo',
    name: 'Hexo',
    icon: 'https://sync.zhongke.co/assets/logos/hexo.png',
    homepage: '',
    capabilities: ['article'],
  }
}
