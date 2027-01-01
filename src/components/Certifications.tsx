import { ExternalLink } from 'lucide-react';

const Certifications = () => {
  const certifications = [
    {
      name: 'OSCP',
      id: 'OS-101-37862',
      image: 'https://images.credly.com/size/220x220/images/ec81134d-e80b-4eb5-ae07-0eb8e1a60fcd/image.png',
      url: 'https://www.credly.com/badges/dda52e90-2942-4be9-b9a5-da345154065f',
      description: 'Offensive Security Certified Professional'
    },
    {
      name: 'AWS SAA',
      id: 'SAA-C03',
      image: 'https://images.credly.com/size/220x220/images/0e284c3f-5164-4b21-8660-0d84737941bc/image.png',
      url: 'https://www.credly.com/badges/b4da644d-3f3b-4df1-8945-9ebf22026340',
      description: 'AWS Certified Solutions Architect - Associate'
    },
    {
      name: 'Certified AppSec Practitioner',
      id: 'ID-6886377',
      image: 'https://pentestingexams.com/wp-content/uploads/2023/01/cert-stamp-2.png',
      url: 'https://candidate.speedexam.net/certificate.aspx?SSTATE=am4131EniU8ntjp4bO5mXT5UoRS21Z0ISzoKdCj5jqLM/zdqiSP9j7hLuMlFl1wxr1N3pNnqW2tTon9axskI0mjZTWtYJKTiL+YsRYHixDo=',
      description: 'SecOps Group'
    },
    {
      name: 'AWS CCP',
      id: 'CLF-C02',
      image: 'https://images.credly.com/size/220x220/images/00634f82-b07f-4bbd-a6bb-53de397fc3a6/image.png',
      url: 'https://www.credly.com/badges/b0644b5f-70d9-48a4-9a7e-a2cb18a31060',
      description: 'AWS Certified Cloud Practitioner'
    },
    {
      name: 'AZ-900',
      id: 'AZ-900',
      image: 'https://images.credly.com/size/220x220/images/be8fcaeb-c769-4858-b567-ffaaa73ce8cf/image.png',
      url: 'https://www.credly.com/badges/4aa0384e-4f40-4e68-a8c0-e2cbf86589c5/public_url',
      description: 'Microsoft Azure Fundamentals'
    },
    {
      name: 'SC-900',
      id: 'SC-900',
      image: 'https://images.credly.com/size/220x220/images/fc1352af-87fa-4947-ba54-398a0e63322e/security-compliance-and-identity-fundamentals-600x600.png',
      url: 'https://www.credly.com/badges/9f726062-e942-4115-8183-778923cea9f7',
      description: 'Microsoft Security, Compliance, & Identity Fundamentals'
    }
  ];

  return (
    <section id="certifications" className="section">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="section-title">
            Certifications
          </h2>
        </div>
        <ul className="flex flex-wrap justify-center gap-4 sm:gap-6">
          {certifications.map((cert) => (
            <li key={cert.id} className="w-32 sm:w-36">
              <a
                href={cert.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={cert.description}
                title={`${cert.description} (ID: ${cert.id})`}
                className="group flex flex-col items-center"
              >
                <img src={cert.image} alt="" width={106} height={106} loading="lazy" className="h-[6.6rem] w-[6.6rem] object-contain" />
                <span className="mt-2 text-xs font-medium text-center text-gray-600 dark:text-gray-300 group-hover:underline">
                  {cert.name}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-10 px-4 flex justify-center">
        <a
          href="https://www.credly.com/badges/528217a3-b2f4-4523-8132-aca87c704f19"
          target="_blank"
          rel="noopener noreferrer"
          className="card card-link flex items-center gap-4 p-4 sm:pr-6 w-full max-w-md"
        >
          <img
            src="https://images.credly.com/size/220x220/images/a29fb5c5-0875-497f-97f7-ec444ce289f3/image.png"
            alt=""
            width={72}
            height={72}
            loading="lazy"
            className="h-[4.5rem] w-[4.5rem] object-contain flex-shrink-0"
          />
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
              Bug bounty recognition
            </span>
            <span className="block mt-1 font-semibold text-gray-900 dark:text-white">
              Information Disclosure
            </span>
            <span className="block text-sm text-gray-600 dark:text-gray-300">GovTech Singapore</span>
          </span>
          <ExternalLink className="h-4 w-4 flex-shrink-0 text-gray-500 dark:text-gray-400" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
};

export default Certifications;
