import { prisma } from '@/lib/prisma'

export async function buscarPerfilPaciente(idUsuario: string) {
  return await prisma.paciente.findFirst({
    where: { id_usuario: idUsuario },
    include: {
      usuario: { select: { nome: true } }
    }
  })
}