Paystack implementation reference

Official source: https://paystack.com/docs/api/transaction/

Initialize transactions with POST https://api.paystack.co/transaction/initialize using Authorization: Bearer SECRET_KEY and Content-Type: application/json. Amount is supplied in the currency subunit; for GHS this implementation converts GHS to pesewas by multiplying by 100. The response includes data.authorization_url and data.reference.

Verify transactions with GET https://api.paystack.co/transaction/verify/{reference} using Authorization: Bearer SECRET_KEY. The test response reports domain=test and transaction status=success when payment succeeds.
