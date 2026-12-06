import { DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/page';
import { DocumentBody } from '../../components/document-body';
import { gettingStarted } from '../../lib/catalog';

const { title, description, toc, file, body } = gettingStarted;
export const metadata = { title, description };

export default function GettingStartedPage() {
  return (
    <DocsPage toc={toc}>
      <DocsTitle>{title}</DocsTitle>
      <DocsDescription>{description}</DocsDescription>
      <DocumentBody file={file} body={body} />
    </DocsPage>
  );
}
