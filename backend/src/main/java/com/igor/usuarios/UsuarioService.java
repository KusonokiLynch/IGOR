package com.igor.usuarios;

import java.util.List;


public interface UsuarioService {

    List<Usuario> listarTodos();
    Usuario guardar(Usuario usuario);
    Usuario buscarPorId(String id);
    void eliminar(String id);
    Usuario buscarPorUsuario(String usuario);

      // NUEVO: guardar lista de usuarios (para carga masiva)
    void guardarTodos(List<Usuario> usuarios);

}

