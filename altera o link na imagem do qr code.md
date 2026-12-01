##### CATALOGO DA TV SERGIPE 

##### 

##### &#x20;**altera o link na imagem do qr code**



esse link https://catalogo-grupo-sergipe.vercel.app é o que esta no qr code , e se eu queira muda para outro link onde eu altero no código



Boa pergunta, porque isso evita um susto na hora da campanha.



O link do QR code não está no código do site



O QR code é só uma imagem (qr-catalogo.png), e o endereço fica gravado dentro dela. Por isso não existe nenhum arquivo do projeto onde você troque o link. Para mudar o destino, você gera uma imagem nova com o novo endereço, usando o mesmo comando de antes:



powershell

\# Gera um QR code novo, apontando para outro endereço.

\# Troque o nome do arquivo e o endereço entre aspas pelos novos.

npx qrcode -o qr-novo.png -w 800 "https://novo-endereco.com.br"



O QR code antigo continua levando ao endereço antigo, e é por isso que os folhetos já impressos não dá para corrigir.



Se a empresa quiser outro endereço para o site



Aí são duas coisas diferentes:



Trocar o endereço do site: isso é feito no painel da Vercel, em Settings → Domains, onde se conecta um domínio próprio (por exemplo, um subdomínio do Grupo Sergipe). Normalmente o endereço .vercel.app continua funcionando depois, mas não vale apostar nisso para folhetos.

Gerar o QR code novo com o endereço final, como no comando acima.



A recomendação é definir o endereço final com o supervisor e a TI do Grupo Sergipe antes de imprimir qualquer folheto. Se não, a alternativa é um QR "dinâmico", que permite trocar o destino depois, mas geralmente é um serviço pago e depende de terceiros.



0800 7222 4921

