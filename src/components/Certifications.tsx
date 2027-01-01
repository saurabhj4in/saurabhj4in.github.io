const Certifications = () => {
  const certifications = [
    {
      name: 'AZ-900',
      id: 'AZ-900',
      image: 'https://images.credly.com/images/be8fcaeb-c769-4858-b567-ffaaa73ce8cf/image.png',
      url: 'https://www.credly.com/badges/4aa0384e-4f40-4e68-a8c0-e2cbf86589c5/public_url',
      description: 'Microsoft Azure Fundamentals'
    },
    {
      name: 'SC-900',
      id: 'SC-900',
      image: 'https://images.credly.com/images/fc1352af-87fa-4947-ba54-398a0e63322e/security-compliance-and-identity-fundamentals-600x600.png',
      url: 'https://www.credly.com/badges/9f726062-e942-4115-8183-778923cea9f7',
      description: 'Microsoft Security, Compliance, & Identity Fundamentals'
    },
    {
      name: 'AWS CCP',
      id: 'CLF-C02',
      image: 'https://images.credly.com/images/00634f82-b07f-4bbd-a6bb-53de397fc3a6/image.png',
      url: 'https://www.credly.com/badges/b0644b5f-70d9-48a4-9a7e-a2cb18a31060',
      description: 'AWS Certified Cloud Practitioner'
    },
    {
      name: 'AWS SAA',
      id: 'SAA-C03',
      image: 'https://images.credly.com/images/0e284c3f-5164-4b21-8660-0d84737941bc/image.png',
      url: 'https://www.credly.com/badges/b4da644d-3f3b-4df1-8945-9ebf22026340',
      description: 'AWS Certified Solutions Architect - Associate'
    },
    {
      name: 'OSCP',
      id: 'OS-101-37862',
      image: 'https://images.credly.com/images/ec81134d-e80b-4eb5-ae07-0eb8e1a60fcd/image.png',
      url: 'https://www.credly.com/badges/dda52e90-2942-4be9-b9a5-da345154065f',
      description: 'Offensive Security Certified Professional'
    },
    {
      name: 'Certified AppSec Practitioner',
      id: 'ID-6886377',
      image: 'https://pentestingexams.com/wp-content/uploads/2023/01/cert-stamp-2.png',
      url: 'https://candidate.speedexam.net/certificate.aspx?SSTATE=am4131EniU8ntjp4bO5mXT5UoRS21Z0ISzoKdCj5jqLM/zdqiSP9j7hLuMlFl1wxr1N3pNnqW2tTon9axskI0mjZTWtYJKTiL+YsRYHixDo=',
      description: 'SecOps Group'
    }
  ];

  // Each half of the track must be wider than the screen, or the loop shows a gap
  const half = [...certifications, ...certifications];
  const track = [...half, ...half];

  return (
    <section id="certifications" className="py-20 relative z-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Certifications
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-blue-600 to-purple-600 mx-auto"></div>
        </div>
      </div>

      <div className="overflow-hidden motion-reduce:overflow-x-auto [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
        <ul className="flex w-max py-2 animate-marquee hover:[animation-play-state:paused] focus-within:[animation-play-state:paused] motion-reduce:animate-none">
          {track.map((cert, index) => {
            const isCopy = index >= certifications.length;
            const logo = (
              <>
                <img src={cert.image} alt="" className="h-[5.5rem] w-[5.5rem] object-contain transition-transform duration-300 group-hover:scale-110" />
                <span className="mt-2 text-xs font-medium text-center text-gray-600 dark:text-gray-300">
                  {cert.name}
                </span>
              </>
            );
            return (
              <li key={index} aria-hidden={isCopy} className="w-36 flex-shrink-0 px-2">
                {cert.url ? (
                  <a
                    href={cert.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`${cert.description} (ID: ${cert.id})`}
                    aria-label={cert.description}
                    tabIndex={isCopy ? -1 : undefined}
                    className="group flex flex-col items-center"
                  >
                    {logo}
                  </a>
                ) : (
                  <div title={cert.description} className="group flex flex-col items-center">
                    {logo}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <p className="mt-8 px-4 text-center text-sm text-gray-600 dark:text-gray-300">
        Recognition:{' '}
        <a
          href="https://www.credly.com/badges/528217a3-b2f4-4523-8132-aca87c704f19"
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-700 dark:text-blue-300 underline"
        >
          Information Disclosure badge, GovTech Singapore bug bounty
        </a>
      </p>
    </section>
  );
};

export default Certifications;
