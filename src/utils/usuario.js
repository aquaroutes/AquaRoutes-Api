// Monta o usuário que pode ser devolvido na resposta da API, com id, nome e perfil.
// O senhaHash fica de fora porque a função só copia esses três campos.
function usuarioPublico(usuario) {
  return { id: usuario.id, nome: usuario.nome, perfil: usuario.perfil };
}

module.exports = { usuarioPublico };