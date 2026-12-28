import Image from 'next/image'
import { Md, MdInline } from '@/components/Markdown'
import Expander from '@/components/site/Expander'
import PixelIcon from '@/components/site/PixelIcon'
import { shortDate } from '@/lib/format'
import { fold } from '@/lib/search'
import type { Blog } from '@/types'

function Post({ blog }: { blog: Blog }) {
  const external = blog.external_url && (
    <a className="act" href={blog.external_url} target="_blank" rel="noopener noreferrer">
      <PixelIcon name="link" size={11} />
      Read article
    </a>
  )
  return (
    <li id={`post-${blog.id}`} data-item data-q={fold([blog.title, blog.description, blog.tag, blog.content?.slice(0, 4000)].filter(Boolean).join(' '))} className="ref">
      <span className="ref-n is-date">{shortDate(blog.date)}</span>
      <div className="ref-body">
        <h2 className="ref-title">{blog.external_url ? <a href={blog.external_url} target="_blank" rel="noopener noreferrer"><MdInline>{blog.title}</MdInline></a> : <MdInline>{blog.title}</MdInline>}</h2>
        {(blog.read_duration || blog.tag) && <p className="ref-meta">{blog.read_duration ? <span>{blog.read_duration} min read</span> : null}{blog.tag && <span className="tag">{blog.tag}</span>}</p>}
        {blog.description && <div className="ref-desc prose"><Md>{blog.description}</Md></div>}
        {blog.content
          ? <Expander id={`post-body-${blog.id}`} label="Read here" openLabel="Close" actions={external}>
              <div className="panel prose">
                {blog.thumbnail_url && <Image className="post-thumb" src={blog.thumbnail_url} alt="" width={1200} height={675} sizes="(max-width: 720px) 100vw, 760px" />}
                <Md>{blog.content}</Md>
              </div>
            </Expander>
          : external && <div className="actions">{external}</div>}
      </div>
    </li>
  )
}

export default function WritingList({ blogs, id }: { blogs: Blog[]; id?: string }) {
  return <ol className="refs" id={id}>{blogs.map(b => <Post key={b.id} blog={b} />)}</ol>
}
