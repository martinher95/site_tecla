import { site } from '@/content/site';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Política de privacidade',
  description: 'Como o site do Tecla Parque Industrial trata dados pessoais e cookies.',
  path: '/privacidade/',
});

export default function PrivacyPage() {
  return (
    <div className="shell py-12 md:py-16">
      <div className="max-w-3xl space-y-4 text-lg text-steel [&_a]:text-brand [&_a]:underline [&_h2]:pt-6 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-navy">
        <h1 className="text-4xl font-semibold tracking-tight text-navy md:text-5xl">Política de privacidade</h1>
        <p>Atualizada em dezembro de 2026. Explica quais dados este site trata e quais são as suas escolhas.</p>

        <h2>Contato por WhatsApp, telefone ou e-mail</h2>
        <p>O site não armazena a mensagem que você escreve: ela é levada ao WhatsApp, onde você decide se quer enviá-la. Quando você entra em contato, usamos os dados informados para responder à sua solicitação.</p>

        <h2>Medição de visitas</h2>
        <p>Podemos usar o Google Tag Manager e o Google Analytics para entender como o site é usado, como páginas visitadas e cliques nos botões de contato. Essas ferramentas só são carregadas se você aceitar, e não enviamos a elas o texto da sua mensagem.</p>
        <p>Guardamos sua escolha neste navegador por até 12 meses. Quando a medição está ativa no site, você pode mudar de ideia em “Preferências de cookies”, no rodapé.</p>

        <h2>Mapa</h2>
        <p>O Google Maps só é carregado quando você clica em “Carregar mapa do Google”. A partir daí, o Google pode receber dados como seu endereço IP, conforme a <a href="https://policies.google.com/privacy?hl=pt-BR">política de privacidade do Google</a>.</p>

        <h2>Hospedagem</h2>
        <p>O site é hospedado na Amazon Web Services, que pode processar dados técnicos da conexão, como endereço IP, para entregar as páginas com segurança.</p>

        <h2>Seus direitos</h2>
        <p>Você pode pedir acesso, correção ou exclusão dos seus dados e tirar dúvidas pelo e-mail <a href={`mailto:${site.email}`}>{site.email}</a>.</p>
      </div>
    </div>
  );
}
