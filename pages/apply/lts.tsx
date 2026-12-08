import dynamic from 'next/dynamic'
import PageSection from '@/components/PageSection'
import CustomLink from '@/components/Link'
import { PageSEO } from '@/components/SEO'
import ClosedNotice from '@/components/ClosedNotice'
import { getApplicationPageProps } from '@/utils/lateApplication'
import type { ApplicationPageProps } from '@/utils/lateApplication'

const LTSApplicationForm = dynamic(
  () => import('@/components/LTSApplicationForm'),
  { ssr: false }
)

export const getServerSideProps = getApplicationPageProps

export default function Apply({ allowSubmit, showForm }: ApplicationPageProps) {
  return (
    <>
      <PageSEO
        title="Apply for Long-Term Support - OpenSats"
        description="Apply for an OpenSats Long-Term Support (LTS) grant for high-impact contributors to Bitcoin and related projects."
      />
      <PageSection title="Long-Term Support" image="/static/images/avatar.png">
        <p>
          The OpenSats LTS Grant program is not bound to meatspace. Developers
          may apply independent of geographical location.
        </p>
        <p>
          In addition to our general{' '}
          <CustomLink
            href="/apply#criteria"
            target="_blank"
            rel="noopener noreferrer"
            title="Opens in a new tab"
          >
            application criteria
          </CustomLink>
          , LTS Grant applicants must:
        </p>
        <ul>
          <li>
            have a track record of making high-quality and high-impact
            open-source contributions to Bitcoin or related projects.
          </li>
          <li>
            be comfortable with{' '}
            <CustomLink href="https://bitcoin-resources.com/books/working-in-public">
              working in public
            </CustomLink>
            , as well as committed to transparency and accountability. OpenSats
            is 501(c)(3) public charity, and grantees are expected to commit to
            providing regular updates on progress towards OpenSats and the
            public at large.
          </li>
          <li>
            be self-motivated, self-driven, and able to work independently.
            Grantees must thrive in an open-source development environment,
            which is a little- to no-management environment.
          </li>
          <li>
            be able to work collaboratively and constructively with potential
            users and other open-source contributors.
          </li>
          <li>
            show a clear step up over regular grants and renewals. LTS Grants
            are reserved for proven contributors with a long-term track record.
          </li>
        </ul>
        <p>
          If the above does not apply to you, please consider applying for a{' '}
          <CustomLink
            href="/apply/grant"
            target="_blank"
            rel="noopener noreferrer"
            title="Opens in a new tab"
          >
            General Grant
          </CustomLink>{' '}
          instead.
        </p>
        <ClosedNotice applicationsOpen={allowSubmit} />
        {showForm && <LTSApplicationForm allowSubmit={allowSubmit} />}
      </PageSection>
    </>
  )
}
