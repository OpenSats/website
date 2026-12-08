import { timingSafeEqual } from 'node:crypto'
import type { GetServerSideProps } from 'next'
import { areApplicationsOpen, isVercelPreview } from './applicationWindow'

export const INVITE_COOKIE = 'late_application_invite'

function isLateApplicationToken(token: unknown): token is string {
  if (typeof token !== 'string' || !/^[0-9a-f]{64}$/.test(token)) return false

  const tokens = (process.env.LATE_APPLICATION_TOKENS ?? '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)

  if (tokens.length > 5) return false

  return tokens.some(
    (value) =>
      /^[0-9a-f]{64}$/.test(value) &&
      timingSafeEqual(Buffer.from(token, 'hex'), Buffer.from(value, 'hex'))
  )
}

export function canSubmitApplication(invite: string | undefined): boolean {
  return areApplicationsOpen() || isLateApplicationToken(invite)
}

export type ApplicationPageProps = {
  allowSubmit: boolean
  showForm: boolean
}

export const getApplicationPageProps: GetServerSideProps<
  ApplicationPageProps
> = async ({ query, req, res, resolvedUrl }) => {
  res.setHeader('Cache-Control', 'private, no-store')

  if (query.invite !== undefined) {
    if (isLateApplicationToken(query.invite)) {
      const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
      res.setHeader(
        'Set-Cookie',
        `${INVITE_COOKIE}=${query.invite}; Path=/; HttpOnly; SameSite=Lax${secure}`
      )
    }

    res.setHeader('Referrer-Policy', 'no-referrer')
    return {
      redirect: { destination: resolvedUrl.split('?')[0], permanent: false },
    }
  }

  const allowSubmit = canSubmitApplication(req.cookies[INVITE_COOKIE])

  return { props: { allowSubmit, showForm: allowSubmit || isVercelPreview() } }
}
