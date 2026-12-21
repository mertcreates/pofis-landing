# Pofis — Tanıtım ve dağıtım sitesi

Mesaiye biraz Pofi.

[pofis.app](https://pofis.app) adresindeki bu site, [Pofis](https://github.com/mertcreates/Pofis) masaüstü uygulamasını tanıtır ve sürüm bildirimlerini yayınlar. Kurulum dosyaları ve değişiklik geçmişi doğrudan bu depodan sunulur.

## Çalıştırma ve doğrulama

Siteyi yerelde açmak için `bun` gerekir.

```sh
bun install --frozen-lockfile
bun run dev
bun run typecheck
bun run build
```

`bun run dev` geliştirme sunucusunu 3001 portunda başlatır. `public/install.ps1` ve `public/install.sh` kurulum betiklerini, `public/releases/` ise sürüm, değişiklik geçmişi ve yapılandırma JSON dosyalarını taşır. `bun run build` öncesi ve sonrasında `scripts/verify.cjs` çalışarak bu dosyaları ve çıktı sınırlarını kontrol eder.

## Lisans

Kaynak kod ve teknik belgeler [PolyForm Strict 1.0.0](LICENSE) kapsamındadır. Pofi çizimleri, açılış sahneleri, site simgeleri ve marka görselleri bu lisansın dışındadır ve tüm hakları saklıdır. Ayrıntılar [ASSET-LICENSE.md](ASSET-LICENSE.md) dosyasındadır.
