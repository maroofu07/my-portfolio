'use client';

import { VscCloudDownload, VscLinkExternal } from 'react-icons/vsc';
import { site } from '@/data/site';
import { useWorkspace } from '@/hooks/useWorkspace';

export function ResumeView() {
  const { resumeAvailable } = useWorkspace();
  if (!resumeAvailable || !site.resume) {
    return (
      <div className="mx-auto max-w-xl px-6 py-16 text-center">
        <h1 className="mb-2 text-xl font-semibold">Resume unavailable</h1>
        <p className="text-sm text-fg2">The resume file could not be found. Please use the contact page to request a copy.</p>
      </div>
    );
  }
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-2.5 text-sm">
        <a href={site.resume} download="Maroof-Uddin-Resume.pdf" className="inline-flex items-center gap-2 rounded-sm bg-status px-3 py-1.5 text-white hover:brightness-110">
          <VscCloudDownload aria-hidden /> Download resume
        </a>
        <a href={site.resume} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-sm border border-line px-3 py-1.5 text-fg hover:bg-hover">
          <VscLinkExternal aria-hidden /> Open in new tab
        </a>
      </div>
      <iframe title="Resume (PDF)" src={`${site.resume}#view=FitH`} className="hidden min-h-0 w-full flex-1 bg-white md:block" />
      <p className="p-6 text-sm text-fg2 md:hidden">PDF preview is not shown on small screens. Use the buttons above to download or open the resume.</p>
    </div>
  );
}
