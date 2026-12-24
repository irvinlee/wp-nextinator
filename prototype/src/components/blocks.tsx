import Image from 'next/image';
import type {
  ButtonNode,
  ContainerNode,
  DividerNode,
  HeadingNode,
  IconListNode,
  ImageNode,
  PageNode,
  TabsNode,
  TextNode,
  UnconvertedNode,
} from '@/page-format';
import styles from './blocks.module.css';
import { Icon } from './icon';
import { className } from './page-css';
import { SavedHtml } from './saved-html';
import { SmartLink } from './smart-link';
import { Tabs } from './tabs';

export function Blocks({ nodes }: { nodes: PageNode[] }) {
  return nodes.map((node) => <Block key={node.id} node={node} />);
}

function Block({ node }: { node: PageNode }) {
  switch (node.type) {
    case 'container':
      return <Container node={node} />;
    case 'heading':
      return <Heading node={node} />;
    case 'text':
      return <Text node={node} />;
    case 'image':
      return <ImageBlock node={node} />;
    case 'button':
      return <Button node={node} />;
    case 'divider':
      return <Divider node={node} />;
    case 'icon-list':
      return <IconList node={node} />;
    case 'tabs':
      return <TabsBlock node={node} />;
    case 'unconverted':
      return <Unconverted node={node} />;
  }
}

function Container({ node }: { node: ContainerNode }) {
  const Tag = node.tag;
  const children = <Blocks nodes={node.children} />;
  return (
    <Tag className={className(node.id)}>
      {node.styles.inner ? <div className={className(node.id, 'inner')}>{children}</div> : children}
    </Tag>
  );
}

function Heading({ node }: { node: HeadingNode }) {
  return <LinkedHtml node={node} className={styles.heading} />;
}

function Text({ node }: { node: TextNode }) {
  return <LinkedHtml node={node} className={styles.text} />;
}

function LinkedHtml({ node, className: ownClass = '' }: { node: HeadingNode | TextNode; className?: string }) {
  const { id, tag: Tag, html, link } = node;
  if (!html) return null;
  const classes = `${ownClass} ${className(id)}`;
  if (!link) return <SavedHtml tag={Tag} className={classes} html={html} />;
  return (
    <Tag className={classes}>
      <SmartLink link={link}>
        <SavedHtml html={html} />
      </SmartLink>
    </Tag>
  );
}

function ImageBlock({ node }: { node: ImageNode }) {
  const { image, alt, caption, link } = node;
  const picture = image && (
    <Image
      className={`${styles.image} ${className(node.id, 'image')}`}
      src={image.src}
      width={image.width}
      height={image.height}
      sizes={`(max-width: ${image.width}px) 100vw, ${image.width}px`}
      alt={alt}
      style={{ aspectRatio: `${image.width} / ${image.height}` }}
      loading="eager"
    />
  );
  const content = picture && link ? <SmartLink link={link}>{picture}</SmartLink> : picture;
  if (caption) {
    return (
      <figure className={`${styles.figure} ${className(node.id)}`}>
        {content}
        <SavedHtml tag="figcaption" className={`${styles.caption} ${className(node.id, 'caption')}`} html={caption} />
      </figure>
    );
  }
  if (!content) return null;
  return node.styles.root ? <div className={className(node.id)}>{content}</div> : content;
}

function Button({ node }: { node: ButtonNode }) {
  if (!node.html) return null;
  const button = (
    <SmartLink link={node.link} className={`${styles.button} ${className(node.id, 'button')}`}>
      <SavedHtml html={node.html} />
    </SmartLink>
  );
  return node.styles.root ? <div className={className(node.id)}>{button}</div> : button;
}

function Divider({ node }: { node: DividerNode }) {
  const line = <hr className={`${styles.line} ${className(node.id, 'line')}`} />;
  return node.styles.root ? <div className={className(node.id)}>{line}</div> : line;
}

function IconList({ node }: { node: IconListNode }) {
  return (
    <ul className={`${styles.iconList} ${className(node.id)}`}>
      {node.items.map((item, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the list never changes
        <li key={index}>
          <SmartLink link={item.link} className={`${styles.iconItem} ${className(node.id, 'item')}`}>
            {item.icon && <Icon name={item.icon} className={`${styles.icon} ${className(node.id, 'icon')}`} />}
            <SavedHtml className={className(node.id, 'label')} html={item.html} />
          </SmartLink>
        </li>
      ))}
    </ul>
  );
}

function TabsBlock({ node }: { node: TabsNode }) {
  return (
    <Tabs
      id={node.id}
      labels={node.items.map((item) => item.label)}
      panels={node.items.map((item, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: two tabs can have the same label
        <Blocks key={index} nodes={item.children} />
      ))}
      classNames={{
        root: className(node.id),
        list: className(node.id, 'list'),
        tab: className(node.id, 'tab'),
        panel: className(node.id, 'panel'),
      }}
    />
  );
}

function Unconverted({ node }: { node: UnconvertedNode }) {
  return (
    <div className={className(node.id)} data-unconverted={node.source}>
      {node.html && <SavedHtml tag="div" html={node.html} />}
      <Blocks nodes={node.children} />
    </div>
  );
}
