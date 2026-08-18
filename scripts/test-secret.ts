import fs from 'node:fs'
import {SignJWT, jwtVerify} from "jose";

import {getSecret} from "@/lib/auth-util";

async function runTest() {
  console.log('🔄 Iniciando teste de validação do HASH_SECRET...')

  try {
    const secretKey = getSecret()
    console.log('✅ HASH_SECRET carregado com sucesso!')

    // 1. Testando a geração de um token JWT com jose
    const payload = { sub: 'user_123', role: 'admin' }
    const token = await new SignJWT(payload)
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('1h')
      .sign(secretKey)

    console.log('✅ Token JWT assinado com sucesso:')
    console.log(`   ${token.substring(0, 30)}...`)

    // 2. Testando a validação/decodificação do token com a mesma chave
    const { payload: verifiedPayload } = await jwtVerify(token, secretKey)
    console.log('✅ Token verificado com sucesso!')
    console.log('   Payload retornado:', verifiedPayload)

    console.log('\n🎉 TESTE CONCLUÍDO: getSecret e jose estão 100% operacionais!')
  } catch (error) {
    console.error('\n💥 FALHA NO TESTE:', (error as Error).message)
  }
}

runTest()