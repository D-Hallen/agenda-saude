import fs from 'node:fs'
import {SignJWT, jwtVerify} from "jose";

function getSecret(): Uint8Array {
  // 1. Tenta ler direto da variável de ambiente (.env)
  let secret = process.env.HASH_SECRET

  // 2. Se não existir no .env, tenta ler do caminho padrão de secrets do Docker
  if (!secret && fs.existsSync('/run/secrets/hash_secret')) {
    try {
      secret = fs.readFileSync('/run/secrets/hash_secret', 'utf8').trim()
    } catch (error) {
      console.error('Erro ao ler arquivo de secret do Docker:', error)
    }
  }

  // 3. Se não encontrou em nenhum lugar, lança o erro
  if (!secret) {
    throw new Error('❌ ERRO: HASH_SECRET não foi encontrado nem em process.env nem em /run/secrets/hash_secret')
  }

  if (secret.length < 32) {
    throw new Error('❌ AVISO DE SEGURANÇA: HASH_SECRET precisa ter no mínimo 32 caracteres.')
  }

  return new TextEncoder().encode(secret)
}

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