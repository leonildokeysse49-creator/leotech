
(function () {
  "use strict";
  var USER_KEY = "leotech_user";

  function getUser() {
    var keys = Object.keys(localStorage);
    var authKey = keys.find(function (k) {
      return k.startsWith("sb-") && k.endsWith("-auth-token");
    });

    if (authKey) {
      try {
        var data = JSON.parse(localStorage.getItem(authKey));
        if (data && data.user) {
          var metadata = data.user.user_metadata || {};
          return {
            id: data.user.id,
            name: metadata.name || "Utilizador",
            email: data.user.email,
            role: metadata.role || "cliente",
            phone: metadata.phone || ""
          };
        }
      } catch (e) {}
    }

    try {
      return JSON.parse(localStorage.getItem(USER_KEY));
    } catch (e) {
      return null;
    }
  }

  async function register(data) {
    if (!window.supabaseClient) {
      throw new Error("Supabase não carregado");
    }

    var res = await window.supabaseClient.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: { name: data.name, role: "cliente" }
      }
    });

    if (res.error) throw new Error(res.error.message);
    return res.data.user;
  }

  async function login(email, password) {
    if (!window.supabaseClient) {
      throw new Error("Supabase não carregado");
    }

    var res = await window.supabaseClient.auth.signInWithPassword({
      email: email,
      password: password
    });

    if (res.error) throw new Error(res.error.message);
    return res.data.user;
  }

  async function logout() {
    try {
      if (window.supabaseClient && window.supabaseClient.auth) {
        // Termina a sessão neste navegador sem depender de revogar
        // sessões abertas noutros dispositivos.
        var res = await window.supabaseClient.auth.signOut({ scope: "local" });
        if (res && res.error) {
          console.error("Erro no logout do Supabase:", res.error);
        }
      }
    } catch (e) {
      console.error("Erro no logout do Supabase:", e);
    } finally {
      // Limpa os dados locais mesmo se o Supabase estiver indisponível
      // ou se signOut devolver um erro.
      try {
        localStorage.removeItem(USER_KEY);

        Object.keys(localStorage).forEach(function (key) {
          if (key.startsWith("sb-") && key.endsWith("-auth-token")) {
            localStorage.removeItem(key);
          }
        });
      } catch (e) {
        console.error("Erro ao limpar a sessão local:", e);
      }
    }

    var inSubdirectory = /\/(conta|admin|estafeta)\//.test(
      window.location.pathname
    );
    var destination = inSubdirectory ? "../index.html" : "index.html";

    // CORREÇÃO: Adiciona ?v=timestamp para quebrar o cache do navegador
    var url = new URL(destination, window.location.href);
    url.searchParams.set('v', Date.now());

    window.location.replace(url.href);
  }

  window.LeotechAuth = {
    getUser: getUser,
    register: register,
    login: login,
    logout: logout
  };
})();
