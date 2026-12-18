import { useState } from "react";

function App() {
  const [busca, setBusca] = useState("");
  const [dados, setDados] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  const buscarPessoa = async () => {
    if (!busca.trim()) {
      alert("Digite um nome para buscar!");
      return;
    }

    setCarregando(true);
    setErro("");
    setDados(null);

    try {
      // 1. PUXA DADOS DO GITHUB (Nome real, email, bio, empresa, localização)
      const res = await fetch(`https://api.github.com/users/${busca}`);

      if (!res.ok) {
        throw new Error(
          "Usuário não encontrado. Verifique se o nome está correto."
        );
      }

      const userData = await res.json();

      // 2. PUXA REPOSITÓRIOS (Para ver o que a pessoa faz)
      const reposRes = await fetch(
        `https://api.github.com/users/${busca}/repos?sort=updated&per_page=5`
      );
      const reposData = await reposRes.json();

      // 3. PUXA IP DA PESSOA (Se tiver IP público, localiza a região)
      let ipInfo = null;
      if (userData.public_repos > 0) {
        // Tentativa de localizar via IP público (se disponível)
        try {
          const ipRes = await fetch("https://ipapi.co/json/");
          const ipData = await ipRes.json();
          // Nota: O ipapi.co puxa o IP de VOCÊ. Para puxar o IP da pessoa,
          // precisaria de um serviço de geolocalização de IP específico do usuário.
          // Mas o GitHub já retorna a localização declarada.
        } catch (e) {
          // Ignora erro de IP, usa a localização do GitHub
        }
      }

      // Formata os dados para exibição
      const perfilCompleto = {
        usuario: userData.login,
        nomeReal: userData.name || "Não informado",
        email: userData.email || "Não público",
        bio: userData.bio || "Sem bio",
        empresa: userData.company
          ? userData.company.replace("@", "")
          : "Não informada",
        localizacao: userData.location || "Não informada",
        blog: userData.blog
          ? userData.blog.replace(/^https?:\/\//, "")
          : "Sem site",
        seguidores: userData.followers,
        seguindo: userData.following,
        publico: userData.public_repos,
        criadoEm: userData.created_at
          ? new Date(userData.created_at).toLocaleDateString("pt-BR")
          : "N/A",
        avatar: userData.avatar_url,
        perfilCompleto: `https://github.com/${userData.login}`,
        repositoriosRecents: Array.isArray(reposData) ? reposData : [],
      };

      setDados(perfilCompleto);
    } catch (err) {
      setErro(err.message);
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white p-4">
      <div className="max-w-2xl mx-auto">
        {/* Cabeçalho */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            🔍 Detector de Dados Pessoais
          </h1>
          <p className="text-slate-400">
            Digite o nome de usuário do GitHub para puxar tudo
          </p>
        </div>

        {/* Barra de Busca */}
        <div className="flex gap-3 mb-8">
          <input
            type="text"
            placeholder="Ex: torvalds, sindresorhus, seu-amigo-dev"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && buscarPessoa()}
            className="flex-1 bg-black/30 border border-purple-500/30 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          <button
            onClick={buscarPessoa}
            disabled={carregando}
            className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 px-6 py-3 rounded-lg font-bold transition"
          >
            {carregando ? "Buscando..." : "🔍 Buscar"}
          </button>
        </div>

        {/* Erro */}
        {erro && (
          <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 mb-6 text-red-200">
            ⚠️ {erro}
          </div>
        )}

        {/* Resultado */}
        {dados && (
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 overflow-hidden">
            {/* Header do Perfil */}
            <div className="p-6 flex items-center gap-4 border-b border-white/10">
              <img
                src={dados.avatar}
                alt={dados.nomeReal}
                className="w-24 h-24 rounded-full border-4 border-purple-500"
              />
              <div>
                <h2 className="text-2xl font-bold">{dados.nomeReal}</h2>
                <p className="text-purple-300">@{dados.usuario}</p>
                <a
                  href={dados.perfilCompleto}
                  target="_blank"
                  className="inline-block mt-2 text-sm bg-purple-600 hover:bg-purple-700 px-3 py-1 rounded transition"
                >
                  Ver Perfil Completo
                </a>
              </div>
            </div>

            {/* Dados Pessoais */}
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-black/20 rounded-lg p-3">
                <p className="text-xs text-slate-400 uppercase">
                  📧 Email Público
                </p>
                <p className="text-white">{dados.email}</p>
              </div>
              <div className="bg-black/20 rounded-lg p-3">
                <p className="text-xs text-slate-400 uppercase">🏢 Empresa</p>
                <p className="text-white">{dados.empresa}</p>
              </div>
              <div className="bg-black/20 rounded-lg p-3">
                <p className="text-xs text-slate-400 uppercase">
                  📍 Localização
                </p>
                <p className="text-white">{dados.localizacao}</p>
              </div>
              <div className="bg-black/20 rounded-lg p-3">
                <p className="text-xs text-slate-400 uppercase">🌐 Site/Blog</p>
                <p className="text-white break-all">{dados.blog}</p>
              </div>
              <div className="bg-black/20 rounded-lg p-3">
                <p className="text-xs text-slate-400 uppercase">
                  👥 Seguidores
                </p>
                <p className="text-white">{dados.seguidores}</p>
              </div>
              <div className="bg-black/20 rounded-lg p-3">
                <p className="text-xs text-slate-400 uppercase">
                  📅 Membro desde
                </p>
                <p className="text-white">{dados.criadoEm}</p>
              </div>
            </div>

            {/* Bio */}
            <div className="px-6 pb-4">
              <h3 className="text-lg font-semibold text-purple-300 mb-2">
                Bio
              </h3>
              <p className="text-slate-200">{dados.bio}</p>
            </div>

            {/* Repositórios Recentes */}
            {dados.repositoriosRecents.length > 0 && (
              <div className="px-6 pb-6">
                <h3 className="text-lg font-semibold text-purple-300 mb-3">
                  📁 Projetos Recentes
                </h3>
                <div className="space-y-2">
                  {dados.repositoriosRecents.map((repo) => (
                    <div key={repo.id} className="bg-black/20 rounded-lg p-3">
                      <p className="font-medium text-white">{repo.name}</p>
                      <p className="text-sm text-slate-400">
                        {repo.description || "Sem descrição"}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        ⭐ {repo.stargazers_count} estrelas | 🍴{" "}
                        {repo.forks_count} forks
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Dica */}
        {!dados && !erro && (
          <div className="bg-white/5 rounded-xl p-6 text-center">
            <h3 className="text-lg font-semibold text-purple-300 mb-2">
              💡 Como usar
            </h3>
            <p className="text-slate-300 mb-4">
              Digite o nome de usuário do GitHub de qualquer pessoa e clique em
              Buscar.
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              {["torvalds", "sindresorhus", "tjx666", "gaearon", "dhh"].map(
                (user) => (
                  <button
                    key={user}
                    onClick={() => {
                      setBusca(user);
                      // Busca automática
                      setTimeout(() => {
                        // Simula o clique para buscar
                        const event = new KeyboardEvent("keypress", {
                          key: "Enter",
                        });
                        // Dispara manualmente para testar
                        buscarPessoa();
                      }, 100);
                    }}
                    className="bg-purple-600/30 hover:bg-purple-600/50 text-purple-200 px-3 py-1 rounded-full text-sm border border-purple-500/30 transition"
                  >
                    {user}
                  </button>
                )
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
