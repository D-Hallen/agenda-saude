import { prisma } from '@/lib/prisma'

export async function retornaIdRole(idUsuario: string) {
  const userRole = await prisma.usuario.findFirst({
    where: { id_usuario: idUsuario },
    include: {
      paciente: { select: { id_paciente: true } },
      especialista: {select: {id_especialista: true}},
      administrador: {select: {id_administrador: true}}
    }
  })
  if (userRole?.paciente){
    return userRole.paciente.id_paciente
  } else if (userRole?.especialista){
    return userRole.especialista.id_especialista
  } else if (userRole?.administrador) {
    return userRole.administrador.id_administrador
  }
 return ''
}