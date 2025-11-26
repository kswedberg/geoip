# GeoIP

A library for getting the geolocation of an IP address. Uses a randomly selected service from the following list:

- ifconfig.co
- ipapi.co
- ipwhois.app
- abstractapi.com (requires ABSTRACT_API_KEY)
- ip2location.io (requires IP2LOCATION_KEY)
- ipinfo.io (requires IPINFO_KEY)
- ipstack.com (requires IPSTACK_KEY)

## Installation

```bash
npm install geoip
```

## Usage

```js
import {useGeoip} from './geoip.js';

const {getLocation} = await useGeoip();

const location = await getLocation();

console.log(location);
/* RETURNS SOMETHING LIKE THIS: */
/*
{
  country: 'US',
  countryCode: 'US',
  countryName: 'United States',
  region: 'Ohio',
  regionCode: 'OH',
  timezone: 'America/Detroit',
  latitude: 40.9353,
  longitude: -75.65,
  service: 'ifconfig.co',
  url: 'https://ifconfig.co/json?ip=[redacted]',
  ip: '[redacted]',
  failures: []
}
*/
```
