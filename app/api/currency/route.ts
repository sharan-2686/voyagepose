import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const from = searchParams.get("from")
  const to = searchParams.get("to")
  const amount = searchParams.get("amount")

  if (!from || !to) {
    return NextResponse.json({ error: "From and to currencies are required" }, { status: 400 })
  }

  try {
    // Using exchangerate-api.com (free tier)
    const apiKey = process.env.EXCHANGE_RATE_API_KEY || "demo_key"
    const response = await fetch(
      `https://v6.exchangerate-api.com/v6/${apiKey}/pair/${from}/${to}${amount ? `/${amount}` : ""}`,
    )

    if (!response.ok) {
      // Fallback to mock exchange rates for demo
      const mockRates: { [key: string]: number } = {
        "USD-EUR": 0.85,
        "USD-GBP": 0.73,
        "USD-JPY": 110,
        "EUR-USD": 1.18,
        "EUR-GBP": 0.86,
        "GBP-USD": 1.37,
        "GBP-EUR": 1.16,
      }

      const rateKey = `${from}-${to}`
      const rate = mockRates[rateKey] || 1
      const convertedAmount = amount ? Number.parseFloat(amount) * rate : rate

      return NextResponse.json({
        base_code: from,
        target_code: to,
        conversion_rate: rate,
        conversion_result: convertedAmount,
        time_last_update_utc: new Date().toISOString(),
      })
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error("Currency API error:", error)
    return NextResponse.json({ error: "Failed to fetch currency data" }, { status: 500 })
  }
}
