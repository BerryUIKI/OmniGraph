export interface GraphLink {
  sourceId: string;
  targetId: string;
  linkText?: string;
  linkType: 'wikilink' | 'connector' | 'reference';
}

export interface BacklinkInfo {
  sourceId: string;
  sourceTitle: string;
  sourceType: 'doc' | 'canvas_node';
  contextSnippet: string;
}

const WIKILINK_REGEX = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;

export class WikilinkEngine {
  static extractLinks(
    sourceId: string,
    content: string,
    availableDocs: { id: string; title: string }[]
  ): GraphLink[] {
    const links: GraphLink[] = [];
    let match: RegExpExecArray | null;

    while ((match = WIKILINK_REGEX.exec(content)) !== null) {
      const rawTarget = match[1].trim();
      const linkText = match[2]?.trim() || rawTarget;

      // Find doc by title or ID
      const targetDoc = availableDocs.find(
        d =>
          d.title.toLowerCase() === rawTarget.toLowerCase() ||
          d.id === rawTarget
      );

      if (targetDoc) {
        links.push({
          sourceId,
          targetId: targetDoc.id,
          linkText,
          linkType: 'wikilink',
        });
      }
    }

    return links;
  }

  static getBacklinksForDoc(
    docId: string,
    allLinks: GraphLink[],
    allDocs: { id: string; title: string; content?: string }[]
  ): BacklinkInfo[] {
    const incoming = allLinks.filter(l => l.targetId === docId);
    return incoming.map(link => {
      const sourceDoc = allDocs.find(d => d.id === link.sourceId);
      return {
        sourceId: link.sourceId,
        sourceTitle: sourceDoc ? sourceDoc.title : link.sourceId,
        sourceType: 'doc',
        contextSnippet: link.linkText
          ? `Referenced via "[[${link.linkText}]]"`
          : 'Linked document',
      };
    });
  }
}
