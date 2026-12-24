// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import type { NextApiRequest, NextApiResponse } from 'next'
import { CURRENCY, MIN_AMOUNT } from '../../config'
import { fetchPostJSONAuthed } from '../../utils/api-helpers'
import { PayReq } from '../../utils/types'
import { allFunds } from 'contentlayer/generated'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method === 'POST') {
    const { amount, btcpay, email, name }: PayReq = req.body
    const REDIRECT = 'https://opensats.org/thankyou'

    try {
      // Validate the amount that was passed from the client.
      if (amount != null && amount < MIN_AMOUNT) {
        throw new Error('Invalid amount.')
      }
      if (!btcpay) {
        throw new Error('Invalid fund.')
      }

      const fund = allFunds.find((f) => f.btcpay === btcpay)
      if (!fund) {
        throw new Error('Invalid fund.')
      }
      const { OS_BTCPAY_URL, OS_BTCPAY_INVOICE_KEY } = process.env
      if (!OS_BTCPAY_URL || !OS_BTCPAY_INVOICE_KEY) {
        throw new Error('BTCPay checkout is not configured.')
      }

      const reqData = {
        currency: CURRENCY,
        metadata: {
          orderId: fund.btcpay,
          fund_name: fund.title,
          buyerName: name || 'anonymous',
          buyerEmail: email || null,
          posData: {
            orderId: fund.btcpay,
            fund_name: fund.title,
            buyerName: name || 'anonymous',
            buyerEmail: email || null,
          },
        },
        checkout: { redirectURL: REDIRECT, paymentMethods: ['BTC-CHAIN'] },
      }

      if (amount) {
        Object.assign(reqData, { amount })
      }
      const data = await fetchPostJSONAuthed(
        `${OS_BTCPAY_URL.replace(/\/$/, '')}/stores/${fund.store}/invoices`,
        `token ${OS_BTCPAY_INVOICE_KEY}`,
        reqData
      )
      res.status(200).json(data)
    } catch (err) {
      console.log(err)
      res.status(500).json({ statusCode: 500, message: (err as Error).message })
    }
  } else {
    res.setHeader('Allow', 'POST')
    res.status(405).end('Method Not Allowed')
  }
}
